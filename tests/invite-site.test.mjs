import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { APP_STORE_URL, GOOGLE_PLAY_URL, configuredDownloads } from "../lib/download-url.js";
import { invitationFromPath } from "../lib/invitation.js";
import { onRequest } from "../functions/r/[id].js";

const root = path.dirname(fileURLToPath(new URL("../package.json", import.meta.url)));
const output = path.join(root, "dist");

function read(file) {
  return readFileSync(path.join(output, file), "utf8");
}

test("red packet crawlers get localized public covers without opening a packet", async () => {
  for (const [language, agent, zh] of [
    ["zh-Hant, en;q=0.8", "Browser", true],
    ["en-US, zh;q=0.6", "MicroMessenger", false],
    ["en;q=0.5, zh-CN;q=0.9", "Browser", true],
    ["zh;q=0", "MicroMessenger", false],
    ["", "MicroMessenger", true],
    ["", "TelegramBot", false],
  ]) {
    const request = new Request("https://go-test.vout.app/r/00000000-0000-4000-8000-000000000000", {
      headers: { "Accept-Language": language, "User-Agent": agent },
    });
    const env = { ASSETS: { fetch(url) {
      assert.equal(url.href, new URL(request.url).origin + (zh ? "/redpacket/zh/" : "/redpacket/"));
      return new Response(read(url.pathname.slice(1) + "index.html"));
    } } };
    const response = await onRequest({ request, env });
    assert.equal(response.headers.get("Content-Language"), zh ? "zh-CN" : "en");
    assert.match(response.headers.get("Vary"), /Accept-Language/);
    const html = await response.text();
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.equal(image, "https://vout.app/assets/" + (zh ? "red-packet.jpg" : "red-packet-en.jpg"));
    assert.ok(existsSync(path.join(output, new URL(image).pathname)));
    assert.match(html, zh ? /property="og:title" content="[^"]*红包/ : /property="og:title" content="[^"]*red packet/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.ok(html.includes(`name="twitter:image" content="${image}"`));
    assert.doesNotMatch(html, /#k=|&amp;t=/);
    assert.ok(!read("index.html").includes(image));
  }
});

test("the static export contains the complete public surface", () => {
  const home = read("index.html");

  assert.match(home, /The RGB wallet for Bitcoin/);
  assert.match(home, /RGB v0\.12/);
  assert.match(home, /What does Precision mean/);
  assert.match(home, /Compatibility varies by wallet/);
  assert.doesNotMatch(home, /Real wallet UI|Release · Testnet4|Mainnet for real value|Testnet4 for testing/);
  assert.match(home, /Lightning balances are held by VOUT/);

  for (const route of ["privacy", "delete-account", "terms", "support", "invite", "redpacket"]) {
    assert.ok(existsSync(path.join(output, route, "index.html")));
  }
  assert.ok(existsSync(path.join(output, "404.html")));

  for (const page of [home, readFileSync(path.join(output, "support", "index.html"), "utf8")]) {
    assert.match(page, /href="https:\/\/t\.me\/voutwallet"/);
    assert.match(page, /href="https:\/\/x\.com\/voutwallet"/);
    assert.match(page, /aria-label="VOUT on Telegram"/);
    assert.match(page, /aria-label="VOUT on X"/);
    assert.doesNotMatch(page, /<a[^>]+href="https:\/\/(?:t\.me|x\.com)\/voutwallet"(?![^>]*rel="noopener noreferrer")/);
  }
  assert.equal(existsSync(path.join(output, "zh")), false);
});

test("search and link previews describe VOUT, with the share image and structured data", () => {
  const home = read("index.html");
  assert.match(home, /<meta property="og:image" content="https:\/\/vout\.app\/assets\/vout-share\.jpg"[^>]*\/>/);
  assert.match(home, /<meta property="og:image:width" content="1200"[^>]*\/>/);
  assert.match(home, /<meta property="og:image:height" content="600"[^>]*\/>/);
  assert.match(home, /<meta name="twitter:card" content="summary_large_image"[^>]*\/>/);
  assert.match(home, /<meta name="twitter:site" content="@voutwallet"[^>]*\/>/);
  assert.match(home, /<meta name="twitter:image" content="https:\/\/vout\.app\/assets\/vout-share\.jpg"[^>]*\/>/);
  assert.match(home, /<link rel="canonical" href="https:\/\/vout\.app\/"[^>]*\/>/);

  const block = home.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s);
  assert.ok(block, "the home page carries schema.org data");
  const graph = JSON.parse(block[1])["@graph"];
  const byType = Object.fromEntries(graph.map((node) => [node["@type"], node]));
  assert.equal(byType.WebSite.name, "VOUT");
  assert.equal(byType.WebSite.url, "https://vout.app/");
  assert.equal(byType.Organization.logo.url, "https://vout.app/assets/vout-mark.png");
  assert.deepEqual(byType.Organization.sameAs, ["https://x.com/voutwallet", "https://t.me/voutwallet"]);
  assert.deepEqual(byType.MobileApplication.sameAs, [APP_STORE_URL, GOOGLE_PLAY_URL]);
  assert.equal(byType.MobileApplication.offers.price, "0");
  assert.equal(byType.MobileApplication.aggregateRating, undefined, "no ratings the page cannot back");

  // The invitation page keeps its small logo card.
  const invite = read("invite/index.html");
  assert.match(invite, /<meta name="twitter:card" content="summary"[^>]*\/>/);
  assert.doesNotMatch(invite, /application\/ld\+json/);
});

test("public assets and locally hosted design fonts survive the export", () => {
  for (const asset of [
    "apple-touch-icon.png",
    "vout-mark.png",
    "vout-mark-192.png",
    "vout-share.jpg",
    "vout-home-testnet4.png",
    "vout-rgb-receive-testnet4.png",
    "vout-rgb-received-testnet4.png",
    "fonts/archivo-latin.woff2",
    "fonts/jetbrains-mono-latin.woff2",
    "fonts/archivo-OFL.txt",
    "fonts/jetbrainsmono-OFL.txt",
  ]) {
    assert.ok(existsSync(path.join(output, "assets", asset)));
  }
});

test("styles use a content-hashed Next.js asset instead of the stale global URL", () => {
  const home = read("index.html");
  assert.match(home, /\/_next\/static\/(?:css|chunks)\/[^"]+\.css/);
  assert.doesNotMatch(home, /href="\/site\.css"/);

  const cssFiles = ["css", "chunks"].flatMap((directory) => {
    const cssDir = path.join(output, "_next", "static", directory);
    if (!existsSync(cssDir)) return [];
    return readdirSync(cssDir)
      .filter((file) => /^[a-zA-Z0-9_-]+\.css$/.test(file))
      .map((file) => `_next/static/${directory}/${file}`);
  });
  assert.ok(cssFiles.length > 0);

  const css = cssFiles.map((file) => read(file)).join("\n");
  assert.match(css, /prefers-reduced-motion/);
  assert.doesNotMatch(css, /animation-timeline/);
  assert.doesNotMatch(css, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
});

test("the signed asset catalogs and universal-link contract stay public", () => {
  for (const network of ["mainnet", "testnet4"]) {
    const envelope = JSON.parse(read(`assets/catalog/${network}.json`));
    assert.equal(envelope.keyId, "vout-catalog-2026-01");
    assert.match(envelope.payload, /^[A-Za-z0-9+/]+=*$/);
    assert.match(envelope.signature, /^[A-Za-z0-9+/]+=*$/);
  }

  const association = JSON.parse(read(".well-known/apple-app-site-association"));
  const details = association.applinks.details[0];
  assert.ok(details.appIDs.includes("3SZ8L4V7T5.app.vout.wallet"));
  assert.deepEqual(details.components.map((component) => component["/"]), ["/invite/*", "/g/*", "/r/*"]);

  const redirects = read("_redirects");
  assert.match(redirects, /^\/invite\/:code\s+\/invite\/\s+200/m);
  assert.match(redirects, /^\/g\/:code\s+\/invite\/\s+200/m);
  assert.match(redirects, /^\/r\/:id\s+\/redpacket\/\s+200/m);
  assert.match(read("_headers"), /apple-app-site-association/);
});

test("downloads validate each channel and allow independent availability", () => {
  assert.deepEqual(configuredDownloads({ testflight: "", apk: " " }), { testflight: "", apk: "" });
  assert.deepEqual(configuredDownloads({
    testflight: " https://testflight.apple.com/join/abcdefgh ",
    apk: "https://downloads.example.com/vout.apk",
  }), {
    testflight: "https://testflight.apple.com/join/abcdefgh",
    apk: "https://downloads.example.com/vout.apk",
  });
  assert.deepEqual(configuredDownloads({ testflight: "", apk: "https://downloads.example.com/vout.apk" }), {
    testflight: "", apk: "https://downloads.example.com/vout.apk",
  });

  for (const testflight of [
    "https://example.com/vout",
    "https://apps.apple.com/app/vout/id123456",
    "https://testflight.apple.com/",
    "https://testflight.apple.com.evil.example/join/abcdefgh",
  ]) {
    assert.throws(() => configuredDownloads({ testflight, apk: "" }), /public TestFlight invitation/);
  }
  for (const channel of ["testflight", "apk"]) {
    for (const value of ["not a URL", "javascript:alert(1)", "http://example.com/vout.apk", "https://user:password@example.com/vout.apk"]) {
      assert.throws(() => configuredDownloads({ testflight: "", apk: "", [channel]: value }), /HTTPS download URL/);
    }
  }
});

test("general download entries use the download section while invitations retain their own page", () => {
  const home = read("index.html");
  const downloads = configuredDownloads();
  assert.match(home, /id="download"/);
  assert.ok(home.includes(`href="${APP_STORE_URL}"`));
  assert.ok(home.includes(`href="${GOOGLE_PLAY_URL}"`));

  for (const channel of ["testflight", "apk"]) {
    if (downloads[channel]) {
      const escapedUrl = downloads[channel].replaceAll("&", "&amp;").replaceAll('"', "&quot;");
      assert.ok(home.includes(`href="${escapedUrl}"`));
    }
  }
  const coming = Array.from(home.matchAll(/<div[^>]+aria-disabled="true"[^>]*>(.*?)<\/div>/g), match => match[1]);
  assert.equal(coming.length, downloads.apk ? 0 : 1);
  if (!downloads.apk) {
    assert.ok(coming.some(row => row.includes("APK") && row.includes("ANDROID · DIRECT DOWNLOAD") && row.includes("COMING SOON")));
  }
  assert.doesNotMatch(home, /href="#"/);
  for (const page of ["support", "pay", "privacy", "terms"]) {
    assert.match(read(`${page}/index.html`), /href="\/#download"/);
  }
  const invite = read("invite/index.html");
  assert.doesNotMatch(invite, /href="\/#download"/);
  assert.ok(invite.includes(`href="${APP_STORE_URL}" target="_blank" rel="noopener noreferrer"`));
  if (downloads.apk) assert.ok(invite.includes(`href="${downloads.apk.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}" target="_blank" rel="noopener noreferrer"`));
  assert.match(invite, /Need to install VOUT\?/);
});

test("public landing content stays readable without client effects or external scripts", () => {
  const home = read("index.html");
  assert.match(home, /id="main"/);
  assert.match(home, /<details[^>]*>/);
  assert.match(home, /Illustrative RGB receive flow/);
  assert.doesNotMatch(home, /style="[^"]*(?:visibility:\s*hidden|opacity:\s*0)/);
  assert.doesNotMatch(home, /<script[^>]+src="https?:/);
  assert.doesNotMatch(home, /TIP #|PAYMENTS SETTLED|near-zero fees|about 1 second/);
});

test("invitation parsing preserves referral and group deep links", () => {
  assert.deepEqual(invitationFromPath("/invite/abcd2345"), { kind: "invite", code: "abcd2345" });
  assert.deepEqual(invitationFromPath("/g/qazr2345"), { kind: "g", code: "qazr2345" });
  assert.deepEqual(invitationFromPath("/invite/contains0"), { kind: "invite", code: null });
  assert.deepEqual(invitationFromPath("/invite/abcd2345/extra"), { kind: null, code: null });
  assert.deepEqual(invitationFromPath("/invite/%E0%A4%A"), { kind: null, code: null });
});

test("public pages remain English-only and do not expose operator identity", () => {
  const publicPages = ["index.html", "privacy/index.html", "terms/index.html", "support/index.html"]
    .map(read)
    .join("\n");
  assert.doesNotMatch(publicPages, /Operator:|Technology Co\.|[\u3400-\u9fff]/);
  assert.match(publicPages, /© 2026 VOUT/);
  assert.doesNotMatch(publicPages, /© 2026 VOUT ·/);
  assert.doesNotMatch(read("sitemap.xml"), /\/zh\//);
});

test("privacy and support preserve wallet safety boundaries", () => {
  const privacy = read("privacy/index.html");
  const support = read("support/index.html");
  const invite = read("invite/index.html");

  assert.match(privacy, /native wallet Core/);
  assert.match(privacy, /Cloudflare, Supabase, GetBlock, Apple, Expo, and Coinbase/);
  assert.match(privacy, /does not include your wallet balance/);
  assert.match(support, /Never type them into chat, email, or a website/);
  assert.match(support, /support@vout\.app/);
  assert.match(invite, /never reveals wallet balances, addresses, or keys/i);
});

test("account deletion is publicly actionable without reinstalling the app", () => {
  const deletion = read("delete-account/index.html");
  assert.match(read("privacy/index.html"), /href="\/delete-account\/"/);
  assert.match(deletion, /mailto:support@vout\.app\?subject=VOUT%20account%20deletion%20request/);
  assert.match(deletion, /even if VOUT is no longer installed/);
  assert.match(deletion, /verify that the account is yours/);
  assert.match(deletion, /Never send a recovery phrase, private key/);
  assert.match(deletion, /What is deleted/);
  assert.match(deletion, /What remains/);
  assert.match(deletion, /about 30 days/);
});
