import Head from "next/head";
import { useEffect, useState } from "react";

import { Brand, DownloadLink } from "../components/chrome";
import { PageMeta } from "../components/page-meta";
import { paymentShareFromFragment } from "../lib/payment-share";
import styles from "../styles/payment-share.module.css";

export default function Pay() {
  const [ready, setReady] = useState(false);
  const [request, setRequest] = useState(null);
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState(false);

  useEffect(() => {
    const readFragment = () => {
      setRequest(paymentShareFromFragment(window.location.hash));
      setReady(true);
      setStatus("");
      setManualCopy(false);
    };
    readFragment();
    window.addEventListener("hashchange", readFragment);
    return () => window.removeEventListener("hashchange", readFragment);
  }, []);

  async function copyRequest() {
    if (!request) return;
    try {
      await navigator.clipboard.writeText(request);
      setStatus("Payment request copied. Open VOUT, choose Send, then paste it.");
    } catch {
      setManualCopy(true);
      setStatus("Copy the complete request below, then paste it in VOUT → Send.");
    }
  }

  return (
    <div className="invite-page">
      <PageMeta
        title="Review a payment request — VOUT"
        description="Copy a payment request to review in your VOUT wallet."
        path="/pay/"
        noIndex
      />
      <Head><meta name="referrer" content="no-referrer" /></Head>
      <main className="invite-shell">
        <section className="invite-card" aria-labelledby="payment-title">
          <header className="invite-brand-row">
            <Brand />
            <span>PAYMENT REQUEST</span>
          </header>
          <div className="invite-copy">
            <p className="eyebrow">Your wallet. Your approval.</p>
            <h1 id="payment-title">
              {request ? "Review this request in VOUT" : ready ? "This link is incomplete" : "Opening your request"}
            </h1>
            <p>
              {request
                ? "Copy the request, open VOUT, and choose Send → Paste. Check the recipient, asset, amount, and network in your wallet before approving."
                : ready
                  ? "Ask the recipient to share the complete VOUT payment link again."
                  : "Reading the link on your device."}
            </p>
          </div>
        </section>
        <section className="invite-actions" aria-label="Payment request actions">
          {request ? <button className="button button-primary" type="button" onClick={copyRequest}>Copy payment request</button> : null}
          <DownloadLink className="button button-secondary" />
        </section>
        <p className="invite-status" role="status" aria-live="polite">{status}</p>
        {manualCopy && request ? (
          <label className={styles.manualCopy}>
            Complete payment request
            <textarea
              readOnly
              rows={5}
              value={request}
              onFocus={(event) => event.currentTarget.select()}
              spellCheck={false}
              autoComplete="off"
            />
          </label>
        ) : null}
        <p className="invite-privacy">
          This page does not send the request details to a server or verify a payment.
          Copying a request never authorizes a transfer. Approval happens only in your wallet.
        </p>
        <a className="invite-about" href="/">Learn about VOUT</a>
      </main>
    </div>
  );
}
