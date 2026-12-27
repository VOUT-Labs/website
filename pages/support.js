import { DownloadLink, SiteFooter, SiteHeader, SkipLink } from "../components/chrome";
import { PageMeta } from "../components/page-meta";

const cards = [
  {
    label: "In the app",
    title: "Start with Help & support",
    body: "Open Settings → Help & support for explanations tied to your app version, wallet state, RGB requests, and pending activity.",
    href: "/#faq",
    action: "Read common answers",
  },
  {
    label: "Contact",
    title: "Email VOUT support",
    body: "Include the app version, device model, what you expected, and what appeared. A public transaction ID is optional; never send secrets.",
    href: "mailto:support@vout.app",
    action: "support@vout.app",
  },
  {
    label: "Payment activity",
    title: "Do not send twice",
    body: "If an on-chain or RGB payment is still processing, keep VOUT open, refresh once, and check the activity detail. Do not repeat the send until the first payment has a clear failed state.",
    href: "mailto:support@vout.app?subject=Payment%20activity%20help",
    action: "Ask about a payment",
  },
  {
    label: "Wallet safety",
    title: "Do not delete or reinstall",
    body: "If VOUT reports that its on-device wallet engine, RGB migration, or local data needs attention, keep the app and its data intact. Reinstalling can remove the only recoverable client-side state.",
    href: "mailto:support@vout.app?subject=Wallet%20safety%20issue",
    action: "Ask before changing anything",
    tone: "danger",
  },
  {
    label: "Recovery",
    title: "RGB recovery needs more than a seed",
    body: "A seed alone may not restore RGB client-side state. Export an encrypted full-state archive and rehearse the restore on another device before relying on it.",
    href: "/#security",
    action: "How VOUT protects state",
  },
];

export default function Support() {
  return (
    <div className="paper-page">
      <PageMeta
        title="Support — VOUT"
        description="VOUT support, wallet safety guidance, and recovery help."
        path="/support/"
      />
      <SkipLink />
      <SiteHeader />
      <main className="legal-main" id="main">
        <header className="legal-hero container">
          <p className="eyebrow">Support</p>
          <h1>Protect the wallet first.</h1>
          <p>
            Find the right next step without exposing keys, passcodes, backup
            passwords, or recovery material to anyone—including VOUT support.
          </p>
        </header>

        <section className="support-grid container">
          <article className="support-card support-card-warm">
            <span className="eyebrow">Download & updates</span>
            <h2>Use the official VOUT app</h2>
            <p>
              Get VOUT for iPhone from the App Store link in the official download
              section. Never install a wallet package sent through chat.
            </p>
            <DownloadLink className="text-link">
              View download options <span aria-hidden="true">↗</span>
            </DownloadLink>
          </article>
          {cards.map((card) => (
            <article className={`support-card${card.tone ? ` support-card-${card.tone}` : ""}`} key={card.title}>
              <span className="eyebrow">{card.label}</span>
              <h2>{card.title}</h2>
              <p>{card.body}</p>
              <a className="text-link" href={card.href}>{card.action} <span aria-hidden="true">↗</span></a>
            </article>
          ))}
        </section>

        <section className="support-security" id="security">
          <div className="container support-security-grid">
            <div>
              <p className="eyebrow eyebrow-light">Support will never ask for</p>
              <h2>Your secrets are not a support ticket.</h2>
            </div>
            <div className="secret-list">
              {[
                ["01", "Wallet passcode", "Keep it on your device."],
                ["02", "Backup password", "VOUT cannot recover it for you."],
                ["03", "Seed or private keys", "Never type them into chat, email, or a website."],
                ["04", "Remote device access", "We will not ask to control your phone or sign a payment."],
              ].map(([index, title, body]) => (
                <article key={index}><span>{index}</span><div><h3>{title}</h3><p>{body}</p></div></article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter compact />
    </div>
  );
}
