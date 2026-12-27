import { generateKeyPairSync } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const target = process.env.VOUT_RGB_CATALOG_SIGNING_KEY_FILE?.trim();
if (!target) {
  throw new Error("VOUT_RGB_CATALOG_SIGNING_KEY_FILE is required");
}
const resolved = path.resolve(target);
if (existsSync(resolved)) {
  throw new Error(`Refusing to overwrite existing key: ${resolved}`);
}
mkdirSync(path.dirname(resolved), { recursive: true, mode: 0o700 });
const { privateKey } = generateKeyPairSync("ed25519");
writeFileSync(
  resolved,
  privateKey.export({ format: "pem", type: "pkcs8" }),
  { mode: 0o600 },
);
chmodSync(resolved, 0o600);
process.stdout.write(`Created protected catalog signing key at ${resolved}\n`);
