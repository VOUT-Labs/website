import { Head, Html, Main, NextScript } from "next/document";

export default function Document({ __NEXT_DATA__ }) {
  return (
    <Html lang={__NEXT_DATA__.page === "/redpacket/zh" ? "zh-CN" : "en"}>
      <Head>
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        {/* Search results show a site's icon; give a crisp PNG beside the ICO. */}
        <link rel="icon" href="/assets/vout-mark-192.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
