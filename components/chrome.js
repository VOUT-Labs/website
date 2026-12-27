export function Brand({ compact = false }) {
  const size = compact ? 32 : 38;

  return (
    <a className="brand" href="/" aria-label="VOUT home">
      <img src="/assets/vout-mark.png" alt="" width={size} height={size} />
      <span>VOUT</span>
    </a>
  );
}

export function DownloadLink({
  href = "/#download",
  className = "button button-primary",
  children = "Download VOUT",
}) {
  return (
    <a
      className={className}
      href={href}
    >
      {children}
    </a>
  );
}

const SOCIAL = [
  {
    name: "Telegram",
    href: "https://t.me/voutwallet",
    path: "M23.91 3.79 20.3 20.84c-.25 1.21-.98 1.5-2 .94l-5.5-4.07-2.66 2.57c-.3.3-.55.56-1.1.56-.72 0-.6-.27-.84-.95L6.3 13.7l-5.45-1.7c-1.18-.35-1.19-1.16.26-1.75l21.26-8.2c.97-.43 1.9.24 1.53 1.73z",
  },
  {
    name: "X",
    href: "https://x.com/voutwallet",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
];

export function SocialLinks({ className = "footer-social" }) {
  return (
    <div className={className}>
      {SOCIAL.map((item) => (
        <a
          key={item.name}
          href={item.href}
          rel="noopener noreferrer"
          aria-label={`VOUT on ${item.name}`}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
            <path d={item.path} fill="currentColor" />
          </svg>
        </a>
      ))}
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <nav className="nav container" aria-label="Primary navigation">
        <Brand />
        <div className="nav-links">
          <a href="/#product">Wallet</a>
          <a href="/#rgb">RGB</a>
          <a href="/#security">Security</a>
          <a href="/support/">Support</a>
        </div>
        <DownloadLink className="nav-download">
          Download <span aria-hidden="true">↓</span>
        </DownloadLink>
      </nav>
    </header>
  );
}

export function SiteFooter({ compact = false }) {
  if (compact) {
    return (
      <footer className="footer footer-compact">
        <div className="container footer-bottom">
          <span>© 2026 VOUT</span>
          <span>
            <a href="/privacy/">Privacy</a>
            <i aria-hidden="true">·</i>
            <a href="/terms/">Terms</a>
            <i aria-hidden="true">·</i>
            <a href="/support/">Support</a>
          </span>
          <SocialLinks className="footer-social footer-social-compact" />
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Brand />
          <p>
            The RGB wallet
            <br />
            for Bitcoin.
          </p>
          <SocialLinks />
        </div>
        <div className="footer-column">
          <strong>Product</strong>
          <a href="/#product">Wallet</a>
          <a href="/#rgb">RGB</a>
          <a href="/#security">Security</a>
          <a href="/#download">Download</a>
        </div>
        <div className="footer-column">
          <strong>Resources</strong>
          <a href="/support/">Support</a>
          <a href="/privacy/">Privacy</a>
          <a href="/terms/">Terms</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 VOUT</span>
        <span>The self-custody RGB wallet.</span>
      </div>
    </footer>
  );
}

export function SkipLink() {
  return (
    <a className="skip-link" href="#main">
      Skip to content
    </a>
  );
}
