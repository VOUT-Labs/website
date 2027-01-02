import React, { useEffect, useRef, useState } from 'react';
import styles from "../styles/home.module.css";

const cx = names => names.split(" ").map(name => styles[name]).filter(Boolean).join(" ");

const EASE = 'cubic-bezier(.2,.7,0,1)';

const STATEMENT = 'See Bitcoin and compatible RGB assets side by side, with pending and available balances clearly separated. Exact Contract IDs stay accessible when you need to verify an asset.'.split(' ');

const FACTS = [
  { k: 'A', v: 'One wallet', d: 'Compatible RGB assets alongside Bitcoin.' },
  { k: 'B', v: 'Two balances', d: 'Pending and available stay distinct.' },
  { k: 'C', v: 'Exact IDs', d: 'Contract IDs whenever verification matters.' },
];

const STEPS = [
  { n: '01', t: 'Choose the exact asset', d: 'Confirm the Contract ID and issuer-declared Precision.' },
  { n: '02', t: 'Create a single-use invoice', d: 'Bind one compatible asset and amount to one receive request.' },
  { n: '03', t: 'Validate on your device', d: 'VOUT checks compatible transfer data and the Bitcoin anchor before updating the available balance.' },
];

const LEDGER = [
  { tag: 'ASSET SELECTED', line: 'Contract ID verified', pend: null, avail: null, anchor: '—' },
  { tag: 'AWAITING PROOF', line: 'Invoice · single use', pend: '1.00', avail: null, anchor: 'pending' },
  { tag: 'VALIDATED', line: 'Validated on this device', pend: null, avail: '1.00', anchor: 'confirmed' },
];

const LIFE = [
  { n: '01', tag: 'FROM YOUR WALLET', t: 'Add funds', d: 'Move funds into a separate Lightning balance held by VOUT. The app shows the required confirmations before a deposit is credited.', count: 'ON-CHAIN DEPOSIT', rep: '' },
  { n: '02', tag: 'VOUT LIGHTNING', t: 'Pay or receive', d: 'Send to another VOUT user or pay a compatible Lightning invoice. External payments depend on routes and liquidity; routing fees may apply.', count: 'SEPARATE BALANCE', rep: 'HELD BY VOUT', live: true },
  { n: '03', tag: 'BACK TO ON CHAIN', t: 'Withdraw', d: 'Request a withdrawal to your on-chain wallet. Review the destination, amount, and fee before confirming.', count: 'REVIEW & CONFIRM', rep: '' },
  { n: '04', tag: 'YOUR WALLET', t: 'Back on-chain', d: 'Follow the withdrawal in your activity. Once confirmed on-chain, the received funds are controlled by your wallet keys.', count: 'ON-CHAIN CONFIRMATION', rep: '' },
];

const COMPARE = [
  ['Who holds the funds?', 'Your wallet keys control your on-chain assets', 'VOUT holds your Lightning balance'],
  ['How payments move', 'Bitcoin transactions and compatible RGB transfers', 'Transfers within VOUT or supported Lightning payments'],
  ['Who signs?', 'Your wallet signs on your device', 'VOUT operates the Lightning node'],
  ['When funds arrive', 'After validation and required chain confirmations', 'When the service confirms the payment or deposit'],
  ['What to back up', 'Recovery material and an encrypted full-state backup', 'Keep access to your VOUT account'],
  ['How balances appear', 'Pending and available on-chain funds', 'A separate Lightning balance'],
];

const INSIDE = [
  { t: 'Keys', s: 'ON DEVICE' }, { t: 'Signing', s: 'ON DEVICE' },
  { t: 'Proof validation', s: 'LOCAL' }, { t: 'RGB state', s: 'LOCAL' },
];
const OUTSIDE = [
  { t: 'Network data', s: 'CANNOT CREATE BALANCE' },
  { t: 'Proof delivery', s: 'CHECKED ON DEVICE' },
  { t: 'VOUT support', s: 'NEVER ASKS FOR SECRETS' },
];

const RESTORE = [
  ['Bitcoin keys', true], ['On-chain BTC', true], ['RGB contracts', false], ['Transfer proofs', false], ['RGB balances', false],
];

const BACKUP = [
  { n: '01', v: 'Export', d: 'an encrypted full-state backup.' },
  { n: '02', v: 'Store', d: 'it separately from your phone.' },
  { n: '03', v: 'Rehearse', d: 'restoring it before the balance matters.' },
];

const FAQ = [
  ['What is RGB?', 'RGB is a protocol for issuing and transferring assets on Bitcoin. Asset state is kept and validated by the wallets involved, and each transfer is anchored to a Bitcoin transaction.'],
  ['Does VOUT work with every RGB wallet?', 'No. VOUT supports compatible fungible RGB v0.12 assets on Bitcoin Layer 1. Compatibility varies by wallet, invoice format, and proof-delivery method.'],
  ['What does Precision mean?', 'Precision is the number of decimal places the issuer declared for an asset. With Precision 2, 100 base units display as 1.00.'],
  ['Does VOUT control my funds?', 'Your on-chain wallet keys and signing stay on your device. Lightning balances are held by VOUT and shown separately from your on-chain funds.'],
  ['What should I back up?', 'Your recovery phrase and an encrypted full-state backup. The seed restores keys; the backup preserves RGB contracts and transfer proofs.'],
];

function useDotField(ref, enabled) {
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, raf = 0;
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const m = { x: -9999, y: -9999, sx: -9999, sy: -9999 };
    const host = c.parentElement;
    const mv = e => { const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; if (m.sx < -999) { m.sx = m.x; m.sy = m.y; } };
    const lv = () => { m.x = -9999; m.y = -9999; };
    const gap = 20;
    const draw = t => {
      ctx.clearRect(0, 0, w, h);
      if (m.x > -999) { m.sx += (m.x - m.sx) * 0.08; m.sy += (m.y - m.sy) * 0.08; } else m.sx += (-9999 - m.sx) * 0.02;
      const cols = Math.ceil(w / gap) + 1, rows = Math.ceil(h / gap) + 1, ox = (w - (cols - 1) * gap) / 2;
      ctx.fillStyle = '#ECEAE4';
      for (let j = 0; j < rows; j++) {
        const y0 = j * gap + 6;
        for (let i = 0; i < cols; i++) {
          const x0 = ox + i * gap;
          const n = Math.sin(x0 * 0.009 + t * 0.00035) * Math.cos(y0 * 0.013 - t * 0.00028) + Math.sin((x0 - y0) * 0.004 + t * 0.00022);
          let b = (n + 2) / 4; b = b * b * b;
          let x = x0, y = y0, f = 0;
          const dx = x0 - m.sx, dy = y0 - m.sy, d2 = dx * dx + dy * dy;
          if (d2 < 48400) { const d = Math.sqrt(d2) || 1; f = 1 - d / 220; const k = f * f * 16; x += dx / d * k; y += dy / d * k; }
          const a = 0.05 + b * 0.5 + f * 0.45;
          if (a < 0.06) continue;
          ctx.globalAlpha = Math.min(1, a);
          const s = 1 + f * 1.2 + b * 0.6;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
    };
    const resize = () => { size(); if (!enabled) draw(0); };
    size();
    if (enabled) { host.addEventListener('pointermove', mv); host.addEventListener('pointerleave', lv); }
    window.addEventListener('resize', resize);
    if (!enabled) draw(0);
    else { const loop = t => { if (c.getBoundingClientRect().bottom > 0) draw(t); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
    return () => { cancelAnimationFrame(raf); host.removeEventListener('pointermove', mv); host.removeEventListener('pointerleave', lv); window.removeEventListener('resize', resize); };
  }, [ref, enabled]);
}

function useReveals(rootRef, enabled) {
  useEffect(() => {
    const root = rootRef.current; if (!root || !enabled || !Element.prototype.animate || !('IntersectionObserver' in window)) return;
    const animations = [];
    const play = (element, frames, options) => animations.push(element.animate(frames, options));
    root.querySelectorAll('[data-line]').forEach((el, i) =>
      play(el, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 1300, delay: 150 + i * 110, easing: EASE, fill: 'backwards' }));
    const run = el => {
      const d = +(el.dataset.d || 0);
      if (el.dataset.rl) play(el, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 1200, delay: d, easing: EASE, fill: 'backwards' });
      else if (el.dataset.row) {
        const r = el.querySelector(`.${styles.rule}`);
        r && play(r, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1200, delay: d, easing: EASE, fill: 'backwards' });
        [...el.children].filter(c => c !== r).forEach(c => play(c, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: d + 120, easing: EASE, fill: 'backwards' }));
      } else play(el, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: d, easing: EASE, fill: 'backwards' });
    };
    const els = [...root.querySelectorAll('[data-rv],[data-rl],[data-row]')];
    let ri = 0, li = 0;
    els.forEach(el => { if (el.dataset.row) el.dataset.d = (ri++ % 4) * 90; if (el.dataset.rl) el.dataset.d = (li++ % 2) * 110; });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.style.visibility = ''; run(e.target); io.unobserve(e.target);
    }), { threshold: 0.15 });
    els.forEach(el => {
      if (el.closest(`.${styles.hero}`)) return run(el);
      const bounds = el.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) return;
      el.style.visibility = 'hidden'; io.observe(el);
    });
    return () => { io.disconnect(); els.forEach(el => { el.style.visibility = ''; }); animations.forEach(animation => animation.cancel()); };
  }, [rootRef, enabled]);
}

export default function VoutSite({ downloads }) {
  const rootRef = useRef(null), cvRef = useRef(null), stmtRef = useRef(null), pinRef = useRef(null), barRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [step, setStep] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useDotField(cvRef, animate);
  useReveals(rootRef, animate);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAnimate(!media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      setScrolled(window.scrollY > 40);
      const st = stmtRef.current;
      if (st && animate) {
        const r = st.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height * 0.75)));
        const ws = st.querySelectorAll('[data-w]');
        ws.forEach((w, i) => { w.style.opacity = 0.16 + Math.min(1, Math.max(0, p * ws.length * 1.1 - i)) * 0.84; });
      }
      const pin = pinRef.current;
      if (pin) {
        const isNarrow = window.innerWidth < 820 || vh < 740 || !animate;
        const r = pin.getBoundingClientRect();
        const p = isNarrow ? Math.min(1, Math.max(0, (vh * 0.7 - r.top) / r.height)) : Math.min(1, Math.max(0, -r.top / (r.height - vh)));
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        if (!isNarrow) setStep(Math.min(2, Math.floor(p * 3.2)));
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    update();
    return () => {
      window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf);
      stmtRef.current?.querySelectorAll('[data-w]').forEach(word => { word.style.opacity = ''; });
    };
  }, [animate]);

  const L = LEDGER[step];

  return (
    <div className={cx(animate ? "v animated" : "v")} ref={rootRef}>
      <a className={cx("skip")} href="#main">Skip to content</a>
      <header className={cx('nav' + (scrolled || menuOpen ? ' scrolled' : ''))} onKeyDown={event => { if (event.key === 'Escape') { setMenuOpen(false); event.currentTarget.querySelector('button')?.focus(); } }}>
        <div className={cx("wrap")}>
          <a href="#top" className={cx("logo")} aria-label="VOUT home">VOUT</a>
          <button className={cx("menu-toggle")} type="button" aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "Close" : "Menu"}</button>
          <nav id="primary-navigation" className={cx(menuOpen ? "menu-open" : "")} aria-label="Primary navigation" onClick={() => setMenuOpen(false)}>
            <a href="#product">Wallet</a>
            <a href="#rgb">RGB</a>
            <a href="#lightning">Lightning</a>
            <a href="#security">Security</a>
            <a href="#faq">Support</a>
            <a href="#download" className={cx("dl")}>Download <span className={cx("mono acc")}>↗</span></a>
          </nav>
        </div>
      </header>

      <main id="main">
      <section id="top" className={cx("hero")}>
        <canvas ref={cvRef} aria-hidden="true" />
        <div className={cx("hero-fade")} />
        <div className={cx("hero-seal mono")} aria-hidden="true">
          <span className={cx("seal-marker")} />
          <span className={cx("seal-line")} />
          <span>SINGLE-USE SEAL<br /><span className={cx("mute")}>CLIENT-SIDE VALIDATION</span></span>
        </div>
        <div className={cx("wrap hero-inner")}>
          <div className={cx("hero-meta mono mute")}>
            <span data-rv="1">BITCOIN & RGB WALLET — iOS</span>
            <span data-rv="1">RGB v0.12 / BITCOIN L1</span>
          </div>
          <div className={cx("hero-body")}>
            <h1>
              <span className={cx("clip")}><span data-line="1">The RGB wallet</span></span>
              <span className={cx("clip")}><span data-line="1" className={cx("mute")}>for Bitcoin.</span></span>
            </h1>
            <div className={cx("hero-row")}>
              <p data-rv="1">Manage compatible RGB assets and Bitcoin from one iPhone wallet. Your on-chain keys and RGB state stay under your control.</p>
              <div className={cx("hero-ctas")} data-rv="1">
                <a href={downloads.appStore} className={cx("btn btn-solid")} target="_blank" rel="noopener noreferrer">Download for iPhone <span className={cx("mono")}>↗</span></a>
                <a href="#rgb" className={cx("btn btn-line")}>How RGB works</a>
              </div>
            </div>
          </div>
          <div className={cx("ticker mono")}>
            <span><i className={cx("sq")} aria-hidden="true" />BITCOIN L1</span>
            <span>CLIENT-VALIDATED</span>
            <span>RGB v0.12</span>
            <span>SCROLL ↓</span>
          </div>
        </div>
      </section>

      <section id="product">
        <div ref={stmtRef} className={cx("wrap split stmt")}>
          <div className={cx("eyebrow mono mute")}>
            <span className={cx("acc")}>01</span>
            <span>YOUR ASSETS, REQUESTS,<br />AND ACTIVITY—TOGETHER.</span>
          </div>
          <p className={cx("words")}>{STATEMENT.map((w, i) => <span key={i} data-w="1">{w}{" "}</span>)}</p>
        </div>
        <div className={cx("wrap facts")}>
          {FACTS.map(f => (
            <div key={f.k} className={cx("fact")} data-rv="1">
              <span className={cx("mono mute")}>{f.k}</span>
              <div><b>{f.v}</b><p>{f.d}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section id="rgb" ref={pinRef} className={cx("paper pin")}>
        <div className={cx("pin-stage")}>
          <div className={cx("wrap pin-head mono")}>
            <span><span className={cx("n")}>02</span>HOW RGB RECEIVING WORKS</span>
            <span>0{step + 1} / 03</span>
          </div>
          <div className={cx("wrap pin-grid")}>
            <div>
              <h2 className={cx("display")}>From receive request<br /><span>to available balance.</span></h2>
              <div className={cx("steps")}>
                {STEPS.map((s, i) => (
                  <button key={s.n} type="button" className={cx('step' + (i === step ? ' on' : ''))} aria-pressed={i === step} aria-controls="receive-example" onClick={() => setStep(i)}>
                    <span className={cx("mono")}>{s.n}</span>
                    <span><strong>{s.t}</strong><span className={cx("step-description")}>{s.d}</span></span>
                  </button>
                ))}
              </div>
            </div>
            <div className={cx("ledger")} id="receive-example" role="group" aria-label="Illustrative RGB receive flow">
              <div className={cx("ledger-top mono")}><span>EXAMPLE · WALLET STATE</span><span className={cx("acc")}>{L.tag}</span></div>
              <div>
                <span className={cx("mono mute ledger-caption")}>{L.line}</span>
                <div className={cx("ledger-amt")}>1.00<span> VOUT</span></div>
              </div>
              <div className={cx("ledger-bal")}>
                <div><span className={cx("mono mute")}>PENDING</span><strong className={cx(L.pend ? 'pend' : '')}>{L.pend || '—'}</strong></div>
                <div><span className={cx("mono mute")}>AVAILABLE</span><strong className={cx(L.avail ? 'avail' : '')}>{L.avail || '—'}</strong></div>
              </div>
              <div className={cx("ledger-meta mono")}>
                <div><span>CONTRACT</span><span>rgb:2bFq…Xk9e</span></div>
                <div><span>PRECISION</span><span>2 · 100 base units</span></div>
                <div><span>ANCHOR</span><span>{L.anchor}</span></div>
              </div>
            </div>
          </div>
          <div className={cx("wrap progress")}><div><i ref={barRef} /></div></div>
        </div>
      </section>
      <section className={cx("paper")}>
        <div className={cx("wrap compat")}>
          <b>Compatibility matters.</b>
          <p>VOUT supports compatible fungible RGB v0.12 assets on Bitcoin Layer 1. Compatibility varies by wallet, invoice format, and proof-delivery method. Start with a small transfer and wait for VOUT to show it as completed before sending more.</p>
        </div>
      </section>

      <section id="lightning">
        <div className={cx("wrap sec")}>
          <div className={cx("split")}>
            <div className={cx("eyebrow mono mute")}><span className={cx("acc")}>03</span><span>VOUT LIGHTNING</span></div>
            <div className={cx("main")}>
              <h2 className={cx("display")}>
                <span className={cx("clip")}><span data-rl="1">A separate balance.</span></span>
                <span className={cx("clip")}><span data-rl="1" className={cx("mute")}>A simpler way to pay.</span></span>
              </h2>
              <p className={cx("lede lede-wide")} data-rv="1">Use a separate Lightning balance held by VOUT. Add funds, pay or receive, and withdraw to your on-chain wallet without managing a channel.</p>
            </div>
          </div>
          <div className={cx("life")}>
            {LIFE.map(s => (
              <div key={s.n} className={cx('life-col' + (s.live ? ' live' : ''))} data-rv="1">
                <div className={cx("life-top")}>
                  <div className={cx("life-bar")}>{s.live && <span className={cx("life-pulse")} aria-hidden="true" />}</div>
                  <div className={cx("life-tag mono")}><span className={cx("t")}>{s.tag}</span><span className={cx("mute")}>{s.n}</span></div>
                  <div><h3>{s.t}</h3><p>{s.d}</p></div>
                </div>
                <div className={cx("life-foot mono")}>
                  <div><span className={cx("t")}>{s.count}</span><span className={cx("mute")}>{s.rep}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={cx("paper")}>
        <div className={cx("wrap sec comparison")}>
          <div className={cx("split")}>
            <div className={cx("eyebrow mono paper-label")}><span className={cx("paper-accent")}>03 — B</span><span>COMPARED</span></div>
            <div className={cx("main")}>
              <h2 className={cx("display display-compact")}>One app. Two balances.<br /><span className={cx("paper-dim")}>Know who holds each.</span></h2>
              <p className={cx("lede comparison-lede")} data-rv="1">Your on-chain wallet and VOUT Lightning have different custody and recovery models. The app keeps their balances separate.</p>
            </div>
          </div>
          <div className={cx("cmp-scroll")} role="region" aria-label="Compare on-chain and Lightning balances" tabIndex={0}>
            <table className={cx("cmp")} data-rv="1">
              <caption className={cx("sr-only")}>On-chain wallet and VOUT Lightning custody and recovery</caption>
              <thead><tr>
                <th scope="col" className={cx("cmp-h")}>What matters</th>
                <th scope="col" className={cx("cmp-h")}>On-chain wallet</th>
                <th scope="col" className={cx("cmp-v cmp-vh")}><span className={cx("mono acc")}>VOUT</span><strong>Lightning</strong></th>
              </tr></thead>
              <tbody>{COMPARE.map(([label, onchain, lightning]) => (
                <tr key={label}>
                  <th scope="row" className={cx("cmp-k")}>{label}</th>
                  <td className={cx("cmp-c")}>{onchain}</td>
                  <td className={cx("cmp-v")}>{lightning}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className={cx("cmp-note mono")}>RGB availability depends on the supported asset and network. Check the app for supported payments, fees, and confirmation requirements.</p>
        </div>
      </section>

      <section id="security">
        <div className={cx("wrap sec")}>
          <div className={cx("split")}>
            <div className={cx("eyebrow mono mute")}><span className={cx("acc")}>04</span><span>SELF-CUSTODY ON CHAIN</span></div>
            <div className={cx("main")}>
              <h2 className={cx("display")}>
                <span className={cx("clip")}><span data-rl="1">Your keys stay close.</span></span>
                <span className={cx("clip")}><span data-rl="1" className={cx("mute")}>Your RGB state does too.</span></span>
              </h2>
              <p className={cx("lede")} data-rv="1">Your on-chain keys and signing stay on your device. Compatible RGB transfer data is validated locally before it can update your available on-chain balance. Lightning balances are held separately by VOUT.</p>
            </div>
          </div>
          <div>
            <div className={cx("list-head mono")}><span>ON YOUR DEVICE</span><span>TRUST</span></div>
            {INSIDE.map(r => (
              <div key={r.t} className={cx("row")} data-row="1">
                <span className={cx("rule")} />
                <span className={cx("row-big")}>{r.t}</span>
                <span className={cx("row-tag mono")}><i className={cx("dot")} />{r.s}</span>
              </div>
            ))}
            <div className={cx("list-head gap mono")}><span>ON-CHAIN SERVICES</span><span>NO WALLET SECRETS</span></div>
            {OUTSIDE.map(r => (
              <div key={r.t} className={cx("row out")} data-row="1">
                <span className={cx("rule")} />
                <span className={cx("row-sm")}>{r.t}</span>
                <span className={cx("mono mute")}>{r.s}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={cx("backup")}>
        <div className={cx("wrap sec")}>
          <div className={cx("split")}>
            <div className={cx("eyebrow mono mute")}><span className={cx("acc")}>05</span><span>RECOVERY BEYOND THE SEED</span></div>
            <div className={cx("main")}>
              <h2 className={cx("display display-compact")}>
                <span className={cx("clip")}><span data-rl="1">A seed restores keys.</span></span>
                <span className={cx("clip")}><span data-rl="1" className={cx("mute")}>A full-state backup preserves RGB state.</span></span>
              </h2>
              <p className={cx("lede")} data-rv="1">RGB contracts and transfer proofs are client-side state. Protect both your recovery material and an encrypted wallet-state archive.</p>
            </div>
          </div>
          <div className={cx("table")} data-rv="1">
            <span className={cx("th mono")}>RESTORES</span><span className={cx("th mono")}>SEED</span><span className={cx("th mono acc")}>FULL-STATE BACKUP</span>
            {RESTORE.map(([t, seed]) => (
              <React.Fragment key={t}>
                <span className={cx("td")}>{t}</span>
                <span className={cx('td' + (seed ? '' : ' no'))}>{seed ? 'Yes' : 'No'}</span>
                <span className={cx("td")}>Yes</span>
              </React.Fragment>
            ))}
          </div>
          <div className={cx("steps3")}>
            {BACKUP.map(b => (
              <div key={b.n} data-rv="1"><span className={cx("mono mute")}>{b.n}</span><p><b>{b.v}</b> {b.d}</p></div>
            ))}
          </div>
          <div className={cx("notice")}>
            <b>VOUT support will never ask for wallet secrets.</b>
            <span>Never share your seed, passcode, private keys, or backup password.</span>
            <a href="/support/#security">Safety guide ↗</a>
          </div>
        </div>
      </section>

      <section id="faq" className={cx("paper faq")}>
        <div className={cx("wrap sec faq-grid")}>
          <div className={cx("eyebrow mono")}><span className={cx("n0")}>06</span><span>SUPPORT</span></div>
          <div className={cx("main faq-main")}>
            <h2 className={cx("display")}>Know what you own.</h2>
            <div className={cx("faq-list")}>
              {FAQ.map(([question, answer], index) => (
                <details key={question} className={cx("faq-item")} open={index === 0}>
                  <summary>
                    <span className={cx("mono faq-number")}>0{index + 1}</span>
                    <span className={cx("q")}>{question}</span>
                    <span className={cx("plus")} aria-hidden="true">+</span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="download-label">
        <div className={cx("wrap sec download-section")}>
          <div className={cx("split")} id="download">
            <div className={cx("eyebrow mono mute")}><span className={cx("acc")}>07</span><span id="download-label">DOWNLOAD</span></div>
            <p className={cx("lede main download-lede")} data-rv="1">Keep Bitcoin and compatible RGB assets together. Your on-chain keys and wallet state stay under your control.</p>
          </div>
          <div className={cx("dl-list")}>
            {[
              { name: "App Store", label: "iPHONE · iOS", href: downloads.appStore },
              ...(downloads.testflight ? [{ name: "TestFlight", label: "iOS BETA", href: downloads.testflight }] : []),
              { name: "APK", label: "ANDROID · DIRECT DOWNLOAD", href: downloads.apk },
              { name: "Google Play", label: "ANDROID", href: downloads.googlePlay },
            ].map(({ name, label, href }) => {
              const Tag = href ? "a" : "div";
              return (
                <Tag key={name} className={cx("dl-row" + (href ? "" : " disabled"))} href={href} target={href ? "_blank" : undefined} rel={href ? "noopener noreferrer" : undefined} aria-disabled={href ? undefined : true} data-row="1">
                  <span className={cx("rule")} />
                  <span className={cx("dl-name")}><strong>{name}</strong><span className={cx("mono mute")}>{label}</span></span>
                  <span className={cx("dl-side mono")}><span className={cx("dl-status")}><i className={cx("dot")} aria-hidden="true" />{href ? "AVAILABLE" : "COMING SOON"}</span><span className={cx("dl-arrow " + (href ? "solid" : "wait"))} aria-hidden="true">{href ? "↗" : "…"}</span></span>
                </Tag>
              );
            })}
          </div>
          <h2 className={cx("final")}><span className={cx("clip")}><span data-rl="1">All yours.</span></span></h2>
          <footer className={cx("footer")}>
            <div className={cx("footer-cols")}>
              <span>RGB assets. Bitcoin keys. All yours.</span>
              <div><a href="#product">Wallet</a><a href="#rgb">RGB</a><a href="#security">Security</a></div>
              <div><a href="/support/">Support</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></div>
              <div><a href="https://t.me/voutwallet" aria-label="VOUT on Telegram" rel="noopener noreferrer">Telegram</a><a href="https://x.com/voutwallet" aria-label="VOUT on X" rel="noopener noreferrer">X</a></div>
            </div>
            <div className={cx("footer-base mono")}><span>© 2026 VOUT</span><span>BITCOIN · RGB · VOUT</span></div>
          </footer>
        </div>
      </section>
      </main>
    </div>
  );
}
