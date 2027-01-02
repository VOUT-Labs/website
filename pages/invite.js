import { useEffect, useState } from "react";

import { Brand } from "../components/chrome";
import { PageMeta } from "../components/page-meta";
import { invitationFromPath } from "../lib/invitation";
import { APP_STORE_URL, configuredDownloads } from "../lib/download-url";

export default function Invite({ downloads }) {
  const [invitation, setInvitation] = useState({ ready: false, kind: null, code: null });
  const [status, setStatus] = useState("");

  useEffect(() => {
    setInvitation({ ready: true, ...invitationFromPath(window.location.pathname) });
  }, []);

  const valid = Boolean(invitation.kind && invitation.code);
  const referral = invitation.kind === "invite";
  const title = valid
    ? referral ? "You’re invited to VOUT" : "Join a VOUT group"
    : invitation.ready ? "This invitation is not available" : "Opening your invitation";
  const description = valid
    ? referral
      ? "Bitcoin and RGB assets in one wallet. Join with this code to receive 250 vRGB points."
      : "Open VOUT to see the group details and decide whether to join."
    : invitation.ready
      ? "Ask the sender to share a new VOUT invitation."
      : "Checking this link on your device.";
  const appHref = valid
    ? referral
      ? `vout://invite?code=${encodeURIComponent(invitation.code)}`
      : `vout://g/${encodeURIComponent(invitation.code)}`
    : "";

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(invitation.code);
      setStatus("Invite code copied");
    } catch {
      setStatus(`Invite code: ${invitation.code}`);
    }
  }

  return (
    <div className="invite-page">
      <PageMeta
        title={`${title} — VOUT`}
        description="Open a VOUT invitation."
        path="/invite/"
        image={{
          url: "https://go.vout.app/assets/vout-mark.png",
          width: 512,
          height: 512,
          type: "image/png",
          alt: "The VOUT logo",
        }}
      />
      <main className="invite-shell">
        <section className="invite-card" aria-labelledby="invite-title">
          <header className="invite-brand-row">
            <Brand />
            <span>{valid ? referral ? "VOUT INVITE" : "GROUP INVITE" : "INVITATION"}</span>
          </header>
          <div className="invite-copy">
            <p className="eyebrow">{valid ? referral ? "From a VOUT member" : "Private group invitation" : "A VOUT invitation"}</p>
            <h1 id="invite-title">{title}</h1>
            <p>{description}</p>
          </div>
          {valid ? (
            <div className="invite-code">
              <span>Invite code</span>
              <strong>{invitation.code}</strong>
            </div>
          ) : null}
        </section>

        <section className="invite-actions" aria-label="Invitation actions">
          {valid ? <a className="button button-primary" href={appHref}>Continue invitation in VOUT</a> : null}
          {valid ? <button className="button button-secondary" type="button" onClick={copyCode}>Copy invite code</button> : null}
        </section>
        <p className="invite-status" role="status" aria-live="polite">{status}</p>
        <section className="invite-install" aria-labelledby="invite-install-title">
          <h2 id="invite-install-title">Need to install VOUT?</h2>
          <p>{valid
            ? "Download VOUT, then return to this page and choose Continue invitation in VOUT. Installing the app alone does not apply this invitation."
            : "Download VOUT for your device. Ask the sender for a valid invitation link to continue."}</p>
          <div className="invite-actions">
            <a className="button button-secondary" href={downloads.appStore} target="_blank" rel="noopener noreferrer">Download for iPhone</a>
            {downloads.apk ? <a className="button button-secondary" href={downloads.apk} target="_blank" rel="noopener noreferrer">Download Android APK</a> : null}
          </div>
        </section>
        <p className="invite-privacy">Opening this page never reveals wallet balances, addresses, or keys.</p>
        <a className="invite-about" href="https://vout.app/">Learn about VOUT</a>
      </main>
    </div>
  );
}

export function getStaticProps() {
  const { apk } = configuredDownloads();
  return { props: { downloads: { appStore: APP_STORE_URL, apk } } };
}
