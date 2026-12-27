import { LegalPage } from "../components/legal-page";

export default function DeleteAccount() {
  return (
    <LegalPage
      title="Delete your VOUT account"
      description="Request deletion of your VOUT Wallet account and associated personal data."
      path="/delete-account/"
      intro="You can request account deletion here, even if VOUT is no longer installed."
      toc={[
        ["#request", "Request deletion"],
        ["#in-app", "Delete in the app"],
        ["#removed", "Data removed"],
        ["#retained", "Data retained"],
      ]}
    >
      <section id="request">
        <h2>Request deletion without the app</h2>
        <p>
          Email <a href="mailto:support@vout.app?subject=VOUT%20account%20deletion%20request">support@vout.app</a> with
          the subject “VOUT account deletion request”. Tell us which network
          (Mainnet or Testnet4) and account you want to delete. Include your VOUT
          username, if you have one, or a public wallet address associated with
          that account. You do not need to create a username to request deletion.
        </p>
        <p>
          We will reply with the steps to verify that the account is yours.
          Sending a request does not itself delete data. Never send a recovery
          phrase, private key, device passcode, or backup password.
        </p>
        <p>
          After ownership is verified, the linked online account and associated
          personal data can be deleted. You will receive confirmation when the
          request is completed. A web or email request cannot erase wallet files
          or exported backups stored on your own devices.
        </p>
      </section>
      <section id="in-app">
        <h2>Delete directly in VOUT</h2>
        <p>
          Select the wallet account and network, then open Settings → Account
          &amp; privacy → Delete VOUT account. Save the required backups, review
          the deletion scope, and authenticate with your device. You do not
          need to contact support for this flow.
        </p>
        <p>
          When the confirmation includes removing this wallet from the device,
          its local recovery material and Bitcoin/RGB wallet data will also be
          removed. Without your saved recovery phrase or private key you can
          lose access to funds; RGB assets also require a full VOUT backup.
          This does not transfer funds or reverse transactions.
        </p>
      </section>
      <section id="removed">
        <h2>What is deleted</h2>
        <p>
          The selected account’s online profile, username, uploaded personal
          files, messages, group memberships, notifications, and associated
          social and points records. Other wallet accounts and networks are
          not included in the request.
        </p>
      </section>
      <section id="retained">
        <h2>What remains</h2>
        <p>
          Blockchain transactions and public asset proofs cannot be erased.
          Other users’ content and copies they have independently saved remain;
          shared groups may continue with another owner. Backups you exported
          elsewhere are not deleted.
        </p>
        <p>
          A minimal completion receipt, without the original account identifier
          or public key, is retained for about 30 days to handle deletion retries
          safely. See the <a href="/privacy/">Privacy Policy</a> for data handling
          and retention details.
        </p>
      </section>
    </LegalPage>
  );
}
