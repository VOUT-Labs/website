export const APP_STORE_URL = "https://apps.apple.com/us/app/vout-wallet/id6805943261";
export const APK_URL = "https://download.vout.app/vout.apk";
export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=app.vout.wallet";

export function configuredDownloads({
  testflight = process.env.VOUT_DOWNLOAD_URL,
  apk = process.env.VOUT_APK_URL ?? APK_URL,
} = {}) {
  const downloads = { testflight: "", apk: "" };

  for (const [channel, value] of Object.entries({ testflight, apk })) {
    const candidate = value?.trim() ?? "";
    if (!candidate) continue;

    const variable = channel === "testflight" ? "VOUT_DOWNLOAD_URL" : "VOUT_APK_URL";
    let parsed;
    try {
      parsed = new URL(candidate);
    } catch {
      throw new Error(`${variable} must be a valid HTTPS download URL`);
    }
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
      throw new Error(`${variable} must be an HTTPS download URL without credentials`);
    }
    if (channel === "testflight" && (
      parsed.hostname !== "testflight.apple.com" ||
      !/^\/join\/[a-zA-Z0-9]+\/?$/.test(parsed.pathname)
    )) {
      throw new Error("VOUT_DOWNLOAD_URL must be a public TestFlight invitation URL");
    }
    downloads[channel] = parsed.toString();
  }

  return downloads;
}
