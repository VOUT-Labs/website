import { SiteFooter, SiteHeader, SkipLink } from "./chrome";
import { PageMeta } from "./page-meta";

export function LegalPage({
  title,
  description,
  path,
  eyebrow = "Legal",
  intro,
  effective,
  notice,
  toc,
  children,
}) {
  return (
    <div className="paper-page">
      <PageMeta title={`${title} — VOUT`} description={description} path={path} />
      <SkipLink />
      <SiteHeader />
      <main className="legal-main" id="main">
        <header className="legal-hero container">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{intro}</p>
          {effective ? <p className="legal-meta">{effective}</p> : null}
          {notice ? <div className="legal-notice">{notice}</div> : null}
        </header>
        <div className="legal-layout container">
          <nav className="legal-toc" aria-label={`${title} sections`}>
            {toc.map(([href, label]) => <a href={href} key={href}>{label}</a>)}
          </nav>
          <article className="legal-copy">{children}</article>
        </div>
      </main>
      <SiteFooter compact />
    </div>
  );
}
