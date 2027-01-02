import Head from "next/head";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { Brand } from "../components/chrome";
import { PageMeta } from "../components/page-meta";
import { APP_STORE_URL, configuredDownloads } from "../lib/download-url";
import {
  copyUrl, requestPacket, errorCopyKey, handoffUrl, holdResult, packetAmount,
  parseRedPacketLink, reservationState, restoreResult, saveResult, storageKey, validView,
} from "../lib/red-packet-link";
import paymentStyles from "../styles/payment-share.module.css";
import styles from "../styles/red-packet.module.css";

const words = {
  title: ["链接红包", "Link red packet"],
  opening: ["正在打开红包", "Opening red packet"],
  reserved: ["已为你预留", "Reserved for you"],
  saved: ["预留记录", "Saved reservation"],
  check: ["在 VOUT 中查看领取状态", "Check collection status in VOUT"],
  open: ["在 VOUT 中打开", "Open in VOUT"],
  reserve: ["抢红包", "Grab a share"],
  tap: ["点击金封抢红包", "Tap the seal to grab a share"],
  private: ["请勿转发领取链接", "Keep your collection link private."],
  verifyFirst: ["完成验证后可抢红包", "Complete verification to open"],
  reserving: ["正在预留", "Reserving your share"],
  collect: ["在 VOUT 中收下", "Collect in VOUT"],
  copy: ["复制领取链接", "Copy collection link"],
  copied: ["领取链接已复制，请勿转发", "Link copied. Keep it private."],
  manual: ["请手动复制领取链接，请勿转发", "Copy this link manually and keep it private."],
  install: ["安装 VOUT 后，回到本页打开红包。", "After installing VOUT, return here to open your red packet."],
  iphone: ["下载 iPhone 版", "Download for iPhone"],
  android: ["下载 Android APK", "Download Android APK"],
  invalid: ["红包链接无效", "This red packet link is invalid."],
  address: ["无法确认网络地址", "Unable to verify your network address."],
  verificationFailed: ["验证未通过", "Verification failed."],
  verificationUnavailable: ["验证服务暂不可用", "Verification is unavailable."],
  limited: ["当前网络已达抢红包上限", "Reservation limit reached on this network."],
  used: ["这份红包已被收下", "This share has been collected."],
  released: ["预留已过期，金额已退回", "The hold expired and the share was returned."],
  claimed: ["你已领取这个红包", "You already claimed this red packet."],
  unavailable: ["红包暂不可用", "Red packets are unavailable."],
  expired: ["红包已过期", "This red packet has expired."],
  refunded: ["红包已退回", "This red packet was refunded."],
  exhausted: ["红包已抢完", "All shares have been taken."],
  sender: ["不能领取自己发的红包", "You cannot claim your own red packet."],
  newMember: ["新成员暂时无法领取", "New members cannot claim yet."],
  claimLimit: ["今天领取的红包已达上限", "Daily claim limit reached."],
  createLimit: ["今天发出的红包已达上限", "Daily sending limit reached."],
  publishing: ["红包正在发送", "This red packet is being sent."],
  forbidden: ["无法领取这个红包", "You cannot claim this red packet."],
  conflict: ["红包信息不一致", "The red packet details do not match."],
  abandoned: ["红包已取消", "This red packet was cancelled."],
  network: ["红包网络不匹配", "Red packet network mismatch."],
  storage: ["无法在此设备保存，请复制领取链接", "Unable to save on this device. Copy the collection link."],
  test: ["Testnet4 · 测试资产无实际价值", "Testnet4 · Test assets have no value"],
};

function Verification({ siteKey, onToken, onError }) {
  const target = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const widget = window.turnstile.render(target.current, {
      sitekey: siteKey, size: target.current.clientWidth < 300 ? "compact" : "normal", callback: onToken,
      "expired-callback": () => onToken(""),
      "error-callback": () => onError("verificationFailed"),
    });
    return () => window.turnstile.remove(widget);
  }, [ready, siteKey, onToken, onError]);
  return <>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      onReady={() => setReady(true)} onError={() => onError("verificationUnavailable")} />
    <div ref={target} className={styles.verification} />
  </>;
}

function Packet({ link, downloads, siteKey, zh }) {
  const [packet, setPacket] = useState(null);
  const [hold, setHold] = useState(null);
  const [fresh, setFresh] = useState(false);
  const [error, setError] = useState(link ? "" : "invalid");
  const [retryAt, setRetryAt] = useState(null);
  const [status, setStatus] = useState("");
  const [verification, setVerification] = useState("");
  const [busy, setBusy] = useState(false);
  const reservation = useRef(null);
  const word = key => words[key][zh ? 0 : 1];
  const date = seconds => new Date(seconds * 1000).toLocaleString(zh ? "zh-CN" : "en-US", {
    year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
  const pending = link && storageKey(link) + ".pending";

  async function reserve(id, turnstile) {
    if (reservation.current) return;
    reservation.current = id;
    setBusy(true);
    try { localStorage.setItem(pending, id); } catch { setStatus("storage"); }
    const data = await requestPacket(fetch, link, "reserve", { reservationId: id, ...(turnstile && { turnstile }) });
    const result = holdResult(data.hold);
    if (data.error || !result) {
      setError(errorCopyKey(data.error));
      if (Number.isSafeInteger(data.retryAt)) setRetryAt(data.retryAt);
      if (data.error && !data.transient) {
        try { localStorage.removeItem(pending); } catch { setStatus("storage"); }
      }
    } else if (data.hold.state !== "held") {
      setError(data.hold.state === "released" ? "released" : "used");
    } else {
      setHold(result);
      setFresh(true);
      try {
        saveResult(localStorage, link, result);
        localStorage.removeItem(pending);
      } catch { setStatus("storage"); }
    }
    setBusy(false);
  }

  useEffect(() => {
    if (!link) return;
    let active = true;
    let saved, previous;
    try {
      saved = restoreResult(localStorage, link);
      previous = localStorage.getItem(pending);
    } catch { setStatus("storage"); }
    if (saved) setHold(saved);
    void requestPacket(fetch, link, "view").then(data => {
      if (!active || saved) return;
      if (data.error || !validView(data.packet, link)) {
        setError(errorCopyKey(data.error));
        return;
      }
      setPacket(data.packet);
      const state = reservationState(data.packet, siteKey, previous, link.token);
      if (state === "resume") void reserve(previous);
      else if (state !== "ready" && state !== "verify" && state !== "collect") setError(state);
    });
    return () => { active = false; };
  }, [link, siteKey]);

  useEffect(() => {
    if (!fresh) return;
    const onVisibility = () => {
      if (document.hidden) setFresh(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [fresh]);

  const token = hold?.token ?? link?.token;
  const collection = (hold || packet) && token && { ...link, token };
  const amount = hold && packetAmount(hold, hold.amountBaseUnits);
  async function copy() {
    try {
      await navigator.clipboard.writeText(copyUrl(collection));
      setStatus("copied");
    } catch { setStatus("manual"); }
  }

  const ready = packet && !error && !collection;
  const waiting = busy || (!packet && !error && !collection);
  const needsVerification = ready && packet.turnstile && !verification;
  const hint = needsVerification ? "verifyFirst" : "tap";
  const label = hold ? (fresh ? "reserved" : "saved") : "title";

  return <main className={styles.shell} lang={zh ? "zh-CN" : "en"}>
    <header className={styles.header}><Brand compact /><span>{word("title")}</span></header>
    {link?.network === "testnet4" && <p className={styles.test}>{word("test")}</p>}
    <section className={styles.card} data-open={Boolean(collection)} data-fresh={fresh}>
      <svg className={styles.waves} viewBox="0 0 360 160" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => <path key={i}
          d={`M0 ${76 + i * 5} C105 ${-105 + i * 13} 214 ${246 - i * 6} 360 ${22 + i * 5}`} />)}
      </svg>
      <div className={styles.sparkles} aria-hidden="true"><i /><i /><i /><i /></div>
      <div className={styles.summary} aria-live="polite">
        {collection && <p className={styles.label}>{word(label)}</p>}
        <h1 className={hold ? styles.amount : undefined} dir="auto">
          {error ? word(error) : hold ? amount : packet ? packet.blessing || word("title") : word("opening")}
        </h1>
        {retryAt && <p>{zh ? `${date(retryAt)} 后可再抢` : `Available again after ${date(retryAt)}`}</p>}
        {hold && <p>{zh ? `领取截止时间 ${date(hold.holdUntil)}` : `Collection deadline ${date(hold.holdUntil)}`}</p>}
        {packet && !collection && <p>{packetAmount(packet, packet.totalBaseUnits)} · {zh
          ? `剩余 ${packet.remaining}/${packet.count} 份` : `${packet.remaining}/${packet.count} remaining`}</p>}
      </div>
      {ready && packet.turnstile && siteKey && !busy && <Verification siteKey={siteKey} onToken={setVerification} onError={setError} />}
      {ready && <button type="button" className={styles.open} aria-label={word(busy ? "reserving" : "reserve")}
        aria-busy={busy} disabled={busy || needsVerification}
        onClick={() => reserve(crypto.randomUUID(), verification)}>
        <span className={styles.seal} aria-hidden="true"><span>{busy ? "···" : zh ? "开" : "Open"}</span></span>
        <span className={styles.hint} role="status">{word(busy ? "reserving" : hint)}</span>
      </button>}
      {!ready && !collection && <div className={styles.closed} aria-hidden="true" aria-busy={waiting}>
        <span className={styles.seal}><span>{waiting ? "···" : "V"}</span></span>
      </div>}
      {collection && <div className={styles.actions}>
        <a href={handoffUrl(collection)}>{word(fresh ? "collect" : "open")} <span aria-hidden="true">↗</span></a>
        <button type="button" onClick={copy}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            {status === "copied" ? <path d="m4 12 5 5L20 6" /> : <>
              <rect x="8" y="8" width="13" height="13" rx="3" /><path d="M16 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2" />
            </>}
          </svg>
          {word("copy")}
        </button>
        <p role="status">{status ? word(status) : word(fresh ? "private" : "check")}</p>
        {status === "manual" && <label className={paymentStyles.manualCopy}>{word("copy")}
          <textarea readOnly value={copyUrl(collection)} onFocus={event => event.currentTarget.select()} spellCheck={false} />
        </label>}
      </div>}
    </section>
    {collection && <footer className={styles.install}>
      <p>{word("install")}</p>
      <a href={downloads.appStore} target="_blank" rel="noopener noreferrer">{word("iphone")}</a>
      {downloads.apk && <a href={downloads.apk} target="_blank" rel="noopener noreferrer">{word("android")}</a>}
    </footer>}
  </main>;
}

export default function RedPacket({ shareZh = false, ...props }) {
  const [page, setPage] = useState(null);
  useEffect(() => {
    const read = () => setPage({ link: parseRedPacketLink(window.location), zh: /^zh/i.test(navigator.language) });
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  return <div className={styles.page}>
    <PageMeta title={shareZh ? "送你一个红包 · VOUT" : "A red packet for you · VOUT"} noIndex
      path={shareZh ? "/redpacket/zh/" : "/redpacket/"} locale={shareZh ? "zh_CN" : "en_US"}
      alternates={{ en: "https://vout.app/redpacket/", zh: "https://vout.app/redpacket/zh/" }}
      description={shareZh ? "点开抢红包，在 VOUT 中收下。" : "Open the envelope and collect your share in VOUT."}
      image={{
        url: shareZh ? "https://vout.app/assets/red-packet.jpg" : "https://vout.app/assets/red-packet-en.jpg",
        width: 1200, height: 630, type: "image/jpeg",
        alt: shareZh ? "VOUT 金封红包" : "VOUT red envelope with a gold seal",
      }} />
    <Head>
      {page && <title>{`${words.title[page.zh ? 0 : 1]} · VOUT`}</title>}
      <meta name="referrer" content="no-referrer" />
    </Head>
    {page && <Packet key={page.link ? copyUrl(page.link) : "invalid"} {...page} {...props} />}
  </div>;
}

export function getStaticProps() {
  const { apk } = configuredDownloads();
  return { props: { downloads: { appStore: APP_STORE_URL, apk }, siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "" } };
}
