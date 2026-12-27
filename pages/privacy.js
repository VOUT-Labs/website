import { LegalPage } from "../components/legal-page";

const toc = [
  ["#scope", "Scope"],
  ["#local", "Wallet data"],
  ["#social", "Social data"],
  ["#use", "How data is used"],
  ["#catalog", "Asset catalog"],
  ["#sharing", "Providers"],
  ["#choices", "Your choices"],
  ["#contact", "Contact"],
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="How VOUT handles wallet, social, and website data."
      path="/privacy/"
      intro="VOUT separates self-custodial wallet data from the optional social services that make usernames, chat, groups, and invitations work."
      effective="Effective September 26, 2026"
      toc={toc}
    >
      <section id="scope">
        <h2>1. Scope</h2>
        <p>
          This Privacy Policy applies to the VOUT mobile application, vout.app,
          and VOUT invitation pages. “VOUT”, “we”, and “us” refer to the provider
          of these services.
        </p>
      </section>
      <section id="local">
        <h2>2. Self-custodial wallet data</h2>
        <p>
          Wallet keys, signing material, the wallet passcode, Bitcoin wallet
          records, and RGB client-side state are handled on your device by
          VOUT’s native wallet Core. They are not uploaded to the social database
          as a custodial account balance.
        </p>
        <p>
          If you export an encrypted full-state backup, you choose where to store
          or share that file. VOUT cannot recover the backup password or recreate
          missing RGB state for you.
        </p>
        <p>
          To synchronize a wallet, VOUT sends public Bitcoin addresses, transaction
          identifiers, and output references to its network gateways and blockchain
          data providers. Those requests let the service look up associated history
          and amounts. They do not send your recovery phrase or private keys.
        </p>
      </section>
      <section id="social">
        <h2>3. Data used by optional social features</h2>
        <p>
          Creating or importing a wallet can provision a pseudonymous service
          account linked by a wallet signature. A chat username is optional.
          When you use social features, the service may also process:
        </p>
        <ul>
          <li>a pseudonymous service account identifier and your chosen username;</li>
          <li>profile information and an avatar you choose to upload;</li>
          <li>friend requests, friendships, group memberships, and group settings;</li>
          <li>chat messages, reactions, read state, and images you send;</li>
          <li>payment-request metadata shared through chat, but not wallet keys;</li>
          <li>device push tokens and notification preferences;</li>
          <li>referral codes, referral relationships, and VOUT points records;</li>
          <li>server-side search queries and abuse reports you submit.</li>
        </ul>
        <p>
          Other members receive the profile and conversation information needed
          for the feature you use. Chat is not end-to-end encrypted. Do not put recovery material, passcodes,
          backup passwords, or private keys in chat.
        </p>
      </section>
      <section id="website">
        <h2>4. Website and invitation data</h2>
        <p>
          The public website is static and does not include an advertising SDK.
          Our hosting and security provider may process standard request information
          such as IP address, browser type, requested URL, and timestamps to deliver
          and protect the site. Invitation URLs contain a routing code; opening an
          invitation page does not expose wallet balances, addresses, or keys to that page.
        </p>
      </section>
      <section id="use">
        <h2>5. How we use data</h2>
        <ul>
          <li>provide usernames, messaging, groups, invitations, and notifications;</li>
          <li>protect accounts, prevent abuse, and maintain service reliability;</li>
          <li>respond to support, legal, or security requests;</li>
          <li>comply with applicable law and enforce the Terms of Use.</li>
        </ul>
        <p>We do not sell wallet or social data for advertising.</p>
      </section>
      <section id="catalog">
        <h2>6. Signed RGB asset catalog</h2>
        <p>
          VOUT may download a signed, presentation-only catalog containing public
          RGB asset metadata such as contract identifiers, names, tickers, precision,
          source information, and approved logos. The catalog is a static discovery
          resource; it does not receive your wallet balance, holdings, invoices,
          transfer proofs, or local search terms.
        </p>
        <p>
          Catalog inclusion, source attribution, or compatibility labels do not
          replace validation by the native wallet Core and are not an endorsement
          of an asset, issuer, price, or legal status.
        </p>
        <p>
          Issuance and marketplace features separately process asset metadata and
          logos submitted for publication, public orders, transaction identifiers,
          quantities, prices, and the proofs needed to validate asset activity.
          Published asset and blockchain records may remain available after
          account deletion. Browsing a catalog does not publish your local holdings.
        </p>
      </section>
      <section id="sharing">
        <h2>7. Service providers and disclosure</h2>
        <p>
          VOUT uses infrastructure providers to operate public pages, social data,
          storage, realtime messaging, push delivery, and public market-price display.
          Current providers include Cloudflare, Supabase, GetBlock, Apple, Expo,
          and Coinbase.
          They process data under their own terms and privacy commitments as needed
          to provide those services.
        </p>
        <p>
          To show a BTC/USD estimate, the mobile application requests the same public
          BTC-USD spot quote for every user from Coinbase. The request does not include
          your wallet balance, addresses, transactions, RGB assets, username, or device
          identifier. The displayed quote is presentation-only and is never used to sign
          or authorize a wallet transaction.
        </p>
        <p>
          To tell you when a newer version is available, the iOS application asks
          Apple’s public App Store lookup for VOUT’s current listing in your
          device’s region. The request includes only the app’s bundle identifier
          and that region code, never your wallet, account, or device identifier.
        </p>
        <p>
          We may also disclose information when required by law, to protect users or
          the service, or in connection with a corporate transaction subject to
          appropriate safeguards.
        </p>
      </section>
      <section id="retention">
        <h2>8. Retention and security</h2>
        <p>
          We retain social data while it is needed to provide the feature, satisfy
          security and legal requirements, or resolve disputes. Uninstalling the app
          or erasing local files alone does not delete online social records. Use the
          in-app account deletion flow to delete linked online data. Deletion cannot
          recover or erase a Bitcoin transaction.
        </p>
        <p>
          We use access controls and encrypted transport, but no networked service is
          risk-free. Keep VOUT updated and report suspected account or security issues promptly.
        </p>
      </section>
      <section id="choices">
        <h2>9. Your choices and rights</h2>
        <p>
          You can permanently delete your online VOUT account in the app under
          Settings → Account &amp; privacy → Delete VOUT account. Confirm the
          deletion and authenticate with your device biometrics or screen-lock credential. You do
          not need to call or email support. When the screen also states that the
          wallet will be removed from this device, save the required backup and
          acknowledge that warning before continuing. Completion is shown only
          after the linked online data and the local data included in the
          confirmation have been removed.
        </p>
        <p>
          This removes the selected wallet account’s online profile, username,
          uploaded files, messages, memberships, notifications, and related social
          and rewards records. It does not remove other users’ accounts or their
          own content. Shared groups may continue with another member as owner.
          Blockchain records and public asset proofs cannot be erased. Other wallet
          accounts and networks are not deleted. Returning to social features does not
          automatically recreate the deleted account; registration requires a
          new, explicit action.
        </p>
        <p>
          The combined account-and-wallet deletion flow removes the selected
          wallet’s on-device recovery phrase or private key, Bitcoin and RGB
          wallet state, and related private local data on the selected network.
          A wallet without a linked online account can still be removed; no
          username registration is required. This does not transfer funds.
          Recovery requires your saved recovery phrase or private key, and RGB
          assets also require a full VOUT backup. Backups you exported elsewhere
          are not deleted. Older versions that offer online-account deletion
          only leave local wallet keys and state on the device.
        </p>
        <p>
          Online deletion continues if you leave the app after the service accepts
          the request. Device removal may require reopening VOUT and completing
          the displayed cleanup. A minimal completion receipt, without the original account
          identifier or public key, is retained for about 30 days to safely
          handle retries. Deletion cannot retract copies other people have
          independently saved or alter public blockchain history.
        </p>
        <p>
          Depending on where you live, you may have rights to access, correct, delete,
          restrict, or receive a copy of personal data. You can change profile and
          notification settings in the app. For requests that cannot be completed in
          the app, use our <a href="/delete-account/">account deletion request page</a>.
          You can initiate a request without reinstalling the app.
        </p>
      </section>
      <section id="children">
        <h2>10. Children</h2>
        <p>
          VOUT is not directed to children under 13, or a higher minimum age where local
          law requires it. We do not knowingly invite children to use the Mainnet beta.
        </p>
      </section>
      <section id="changes">
        <h2>11. Changes</h2>
        <p>
          We may update this policy as the product or law changes. We will publish the
          current version here and update its effective date.
        </p>
      </section>
      <section id="contact">
        <h2>12. Contact</h2>
        <p>Privacy requests: <a href="mailto:support@vout.app">support@vout.app</a>.</p>
      </section>
    </LegalPage>
  );
}
