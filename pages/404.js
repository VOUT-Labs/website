import { Brand } from "../components/chrome";
import { PageMeta } from "../components/page-meta";

export default function NotFound() {
  return (
    <div className="paper-page error-page">
      <PageMeta
        title="Page not found — VOUT"
        description="The requested VOUT page was not found."
        path="/404/"
        noIndex
      />
      <main className="error-main">
        <div className="container">
          <Brand />
          <p className="eyebrow">404</p>
          <h1>This page is not here.</h1>
          <p>Return to VOUT or ask the sender for a new invitation if a shared link brought you here.</p>
          <div className="error-actions">
            <a className="button button-primary" href="/">Go to VOUT</a>
            <a className="button button-secondary" href="/support/">Get support</a>
          </div>
        </div>
      </main>
    </div>
  );
}
