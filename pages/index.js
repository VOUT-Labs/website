import { PageMeta } from "../components/page-meta";
import VoutSite from "../components/vout-site";
import { APP_STORE_URL, GOOGLE_PLAY_URL, configuredDownloads } from "../lib/download-url";
import { homeStructuredData } from "../lib/structured-data";

const DESCRIPTION = "Bitcoin and compatible RGB assets in one wallet. Control your on-chain keys and RGB state on your device, with a separate VOUT Lightning balance.";

export default function Home({ downloads }) {
  return (
    <>
      <PageMeta
        title="VOUT — The RGB wallet for Bitcoin"
        description={DESCRIPTION}
        themeColor="#0D0D0C"
        structuredData={homeStructuredData(DESCRIPTION)}
      />
      <VoutSite downloads={downloads} />
    </>
  );
}

export function getStaticProps() {
  return { props: { downloads: { appStore: APP_STORE_URL, googlePlay: GOOGLE_PLAY_URL, ...configuredDownloads() } } };
}
