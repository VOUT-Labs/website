import { PageMeta } from "../components/page-meta";
import VoutSite from "../components/vout-site";
import { APP_STORE_URL, configuredDownloads } from "../lib/download-url";

export default function Home({ downloads }) {
  return (
    <>
      <PageMeta
        title="VOUT — The RGB wallet for Bitcoin"
        description="Bitcoin and compatible RGB assets in one wallet. Control your on-chain keys and RGB state on your device, with a separate VOUT Lightning balance."
        themeColor="#0D0D0C"
      />
      <VoutSite downloads={downloads} />
    </>
  );
}

export function getStaticProps() {
  return { props: { downloads: { appStore: APP_STORE_URL, ...configuredDownloads() } } };
}
