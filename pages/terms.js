import { LegalPage } from "../components/legal-page";

const toc = [
  ["#agreement", "Agreement"],
  ["#wallet", "Self-custody"],
  ["#beta", "Beta risks"],
  ["#conduct", "Acceptable use"],
  ["#catalog", "Asset catalog"],
  ["#disclaimers", "Disclaimers"],
  ["#contact", "Contact"],
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Use"
      description="Terms governing the VOUT Mainnet beta, website, and optional social services."
      path="/terms/"
      intro="These terms govern access to the VOUT Mainnet beta, website, social features, and self-custodial wallet software."
      effective="Effective September 2, 2026"
      notice="VOUT is beta software. Use conservative amounts and complete a tested full-state recovery before relying on the wallet."
      toc={toc}
    >
      <section id="agreement">
        <h2>1. Agreement</h2>
        <p>By accessing or using VOUT, you agree to these Terms of Use. If you do not agree, do not use the service.</p>
        <p>You must be legally able to enter into this agreement where you live.</p>
      </section>
      <section id="wallet">
        <h2>2. Self-custody and your responsibilities</h2>
        <p>
          VOUT provides software that lets you control wallet keys on your device.
          We do not take custody of Bitcoin or RGB assets and cannot reverse blockchain
          transactions, sign on your behalf, or restore missing keys, passwords, or
          RGB client-side state.
        </p>
        <p>You are responsible for:</p>
        <ul>
          <li>protecting your device, wallet passcode, and backup password;</li>
          <li>creating and testing an encrypted full-state backup;</li>
          <li>verifying recipients, assets, amounts, fees, and network before sending;</li>
          <li>keeping the app and operating system updated;</li>
          <li>complying with laws, taxes, and sanctions that apply to you.</li>
        </ul>
      </section>
      <section id="beta">
        <h2>3. Mainnet beta and protocol risks</h2>
        <p>
          The beta may contain defects, experience downtime, change data formats, or
          require migration. Bitcoin fees and confirmations can vary. RGB transfers
          depend on Bitcoin anchors, client-side state, compatible counterparties,
          and proof delivery.
        </p>
        <p>
          Do not use the beta for large balances, emergency funds, or funds you cannot
          afford to lose. A feature shown in development or documentation is not a
          promise that it is available in your build.
        </p>
      </section>
      <section id="social">
        <h2>4. Social features</h2>
        <p>
          Usernames, chat, groups, images, invitations, and notifications are networked
          services separate from wallet custody. Other users control what they send.
          VOUT does not endorse user-generated content, asset issuers, payment requests,
          or invitations.
        </p>
      </section>
      <section id="catalog">
        <h2>5. Asset discovery and third-party metadata</h2>
        <p>
          VOUT may display signed directory metadata from VOUT or identified providers
          to help you discover RGB assets. A listing, logo, source label, publisher claim,
          or compatibility test is informational and is not custody, investment advice,
          a guarantee, or an endorsement. Contract identifiers can identify assets with
          similar names; verify the exact asset and recipient before acting.
        </p>
        <p>
          Adding an asset to your wallet saves discovery metadata only. It does not create
          a balance. The native wallet Core remains the authority for received contracts,
          transfer proofs, and balances.
        </p>
      </section>
      <section id="conduct">
        <h2>6. Acceptable use</h2>
        <p>You may not use VOUT to:</p>
        <ul>
          <li>violate law, sanctions, or the rights of another person;</li>
          <li>harass, defraud, impersonate, or distribute unlawful content;</li>
          <li>probe, overload, bypass, or interfere with service security;</li>
          <li>send malware, spam, or automated traffic that harms the service;</li>
          <li>misrepresent an asset, issuer, invitation, or payment request.</li>
        </ul>
        <p>
          We may restrict social-service access to protect users, comply with law, or
          respond to abuse. This does not give us control over your self-custodial on-chain funds.
        </p>
      </section>
      <section id="third-party">
        <h2>7. Third-party networks and services</h2>
        <p>
          VOUT interoperates with Bitcoin, RGB software, indexers, app stores, hosting,
          messaging infrastructure, and other third-party services. Their availability
          and behavior are outside our control and may be governed by separate terms.
        </p>
      </section>
      <section id="ownership">
        <h2>8. Software and content</h2>
        <p>
          VOUT and its branding, interface, and service content are protected by applicable
          intellectual-property laws. These terms give you a limited, revocable,
          non-transferable right to use the beta for its intended purpose; they do not
          transfer ownership.
        </p>
      </section>
      <section id="disclaimers">
        <h2>9. No financial advice; disclaimers</h2>
        <p>
          VOUT does not provide investment, legal, tax, or financial advice. Asset names,
          balances, issuers, or messages displayed by the app are not endorsements.
        </p>
        <p>
          BTC/USD estimates are informational spot-price displays. They may be delayed,
          unavailable, or differ from an executable price and must not be treated as a
          trade quote or transaction authorization.
        </p>
        <p>
          To the extent permitted by law, the beta is provided “as is” and “as available”,
          without warranties of uninterrupted operation, compatibility, merchantability,
          fitness for a particular purpose, or non-infringement.
        </p>
      </section>
      <section id="liability">
        <h2>10. Limitation of liability</h2>
        <p>
          To the extent permitted by law, VOUT and its operator will not be liable for
          indirect, incidental, special, consequential, or punitive damages, or for loss
          of keys, client-side state, assets, profits, data, access, or goodwill arising
          from the beta. Rights that cannot legally be excluded remain unaffected.
        </p>
      </section>
      <section id="changes">
        <h2>11. Changes and termination</h2>
        <p>
          We may update the beta and these terms. The current version and effective date
          will be published here. You may stop using VOUT at any time, but removing the
          app without a tested recovery may make wallet data unrecoverable.
        </p>
      </section>
      <section id="law">
        <h2>12. Governing terms</h2>
        <p>
          Applicable governing law, venue, consumer protections, and dispute procedures
          may depend on your jurisdiction and the final launch markets. Nothing in these
          terms removes rights that local law makes non-waivable.
        </p>
      </section>
      <section id="contact">
        <h2>13. Contact</h2>
        <p>Questions about these terms: <a href="mailto:support@vout.app">support@vout.app</a>.</p>
      </section>
    </LegalPage>
  );
}
