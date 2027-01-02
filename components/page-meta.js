import Head from "next/head";

const SITE = "https://vout.app";

/** The link preview X, Telegram, iMessage and Facebook show for a shared page. */
export const SHARE_IMAGE = {
  url: `${SITE}/assets/vout-share.jpg`,
  width: 1200,
  height: 600,
  type: "image/jpeg",
  alt: "VOUT: receive RGB v0.12 assets on your phone. A receive invoice shown in the VOUT app.",
};

export function PageMeta({
  title,
  description,
  path = "/",
  image = SHARE_IMAGE,
  locale = "en_US",
  alternates,
  noIndex = false,
  themeColor = "#eceae4",
  structuredData = null,
}) {
  const canonical = new URL(path, SITE).toString();
  const english = alternates?.en ?? canonical;

  return (
    <Head>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={description} />
      <meta name="theme-color" content={themeColor} />
      {noIndex ? <meta name="robots" content="noindex" /> : null}
      <meta property="og:site_name" content="VOUT" />
      <meta property="og:locale" content={locale} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image.url} />
      <meta property="og:image:secure_url" content={image.url} />
      <meta property="og:image:type" content={image.type} />
      <meta property="og:image:width" content={String(image.width)} />
      <meta property="og:image:height" content={String(image.height)} />
      <meta property="og:image:alt" content={image.alt} />
      {/* A square image (the logo) reads better as a small card. */}
      <meta name="twitter:card" content={image.width === image.height ? "summary" : "summary_large_image"} />
      <meta name="twitter:site" content="@voutwallet" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image.url} />
      <meta name="twitter:image:alt" content={image.alt} />
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="en" href={english} />
      {alternates?.zh && <link rel="alternate" hrefLang="zh-CN" href={alternates.zh} />}
      <link rel="alternate" hrefLang="x-default" href={english} />
      {structuredData === null ? null : (
        // A data block, not a script: the CSP's script-src does not apply to it.
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      )}
    </Head>
  );
}
