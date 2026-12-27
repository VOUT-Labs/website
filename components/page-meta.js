import Head from "next/head";

export function PageMeta({
  title,
  description,
  path = "/",
  image = "https://vout.app/assets/vout-mark.png",
  largeImage,
  locale,
  alternates,
  noIndex = false,
  themeColor = "#eceae4",
}) {
  const canonical = new URL(path, "https://vout.app").toString();
  const english = alternates?.en ?? canonical;

  return (
    <Head>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="description" content={description} />
      <meta name="theme-color" content={themeColor} />
      {noIndex ? <meta name="robots" content="noindex" /> : null}
      <meta property="og:site_name" content="VOUT" />
      {locale && <meta property="og:locale" content={locale} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={image} />
      {largeImage && <meta property="og:image:width" content={String(largeImage.width)} />}
      {largeImage && <meta property="og:image:height" content={String(largeImage.height)} />}
      {largeImage && <meta property="og:image:alt" content={largeImage.alt} />}
      <meta name="twitter:card" content={largeImage ? "summary_large_image" : "summary"} />
      {largeImage && <meta name="twitter:image" content={image} />}
      {largeImage && <meta name="twitter:image:alt" content={largeImage.alt} />}
      {largeImage && <meta name="twitter:title" content={title} />}
      {largeImage && <meta name="twitter:description" content={description} />}
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="en" href={english} />
      {alternates?.zh && <link rel="alternate" hrefLang="zh-CN" href={alternates.zh} />}
      <link rel="alternate" hrefLang="x-default" href={english} />
    </Head>
  );
}
