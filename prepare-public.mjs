import { cpSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(root, "public/assets");
const mobileAssets = path.join(root, "../mobile/assets");

if (!existsSync(mobileAssets)) process.exit(0);

mkdirSync(assets, { recursive: true });

for (const [source, destination] of [
  ["web-app-manifest-512x512.png", "vout-mark.png"],
  ["web-app-manifest-192x192.png", "vout-mark-192.png"],
  ["apple-touch-icon.png", "apple-touch-icon.png"],
]) {
  cpSync(path.join(mobileAssets, source), path.join(assets, destination));
}

cpSync(path.join(mobileAssets, "favicon.ico"), path.join(root, "public/favicon.ico"));
