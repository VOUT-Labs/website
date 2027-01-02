import { SHARE_IMAGE } from "../components/page-meta.js";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "./download-url.js";

const SITE = "https://vout.app/";
const LOGO = "https://vout.app/assets/vout-mark.png";
const ACCOUNTS = ["https://x.com/voutwallet", "https://t.me/voutwallet"];

/**
 * schema.org data for the home page: the site's name (so search shows "VOUT"
 * rather than the bare domain), the organisation behind it with its logo and
 * official accounts, and the app with its two stores. Facts only: no ratings,
 * prices other than free, or claims the page itself does not make.
 */
export function homeStructuredData(description) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE}#website`,
        url: SITE,
        name: "VOUT",
        alternateName: ["VOUT Wallet", "vout.app"],
        inLanguage: "en",
        publisher: { "@id": `${SITE}#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE}#organization`,
        name: "VOUT",
        url: SITE,
        logo: { "@type": "ImageObject", url: LOGO, width: 512, height: 512 },
        sameAs: ACCOUNTS,
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "support@vout.app" },
      },
      {
        "@type": "MobileApplication",
        "@id": `${SITE}#app`,
        name: "VOUT",
        alternateName: "VOUT Wallet",
        description,
        url: SITE,
        image: SHARE_IMAGE.url,
        applicationCategory: "FinanceApplication",
        operatingSystem: "iOS, Android",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${SITE}#organization` },
        sameAs: [APP_STORE_URL, GOOGLE_PLAY_URL],
      },
    ],
  };
}
