import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import * as links from "../lib/red-packet-link.js";

const packetId = "12345678-1234-4123-8123-123456789abc";
const shareKey = "A_-" + "a".repeat(40), token = "B".repeat(43);
const link = { network: "testnet4", packetId, shareKey };
const url = `https://go-test.vout.app/r/${packetId}#k=${shareKey}`;
const result = { token, amountBaseUnits: "1234000", holdUntil: 2000000000, asset: "btc", ticker: "sats", precision: 0 };
const parse = value => links.parseRedPacketLink(new URL(value));

test("accepts only the packet path, a single fragment key and optional token", () => {
  assert.deepEqual(parse(url), link);
  assert.deepEqual(parse(url + "&t=" + token), { ...link, token });
  for (const bad of [url.replace(packetId, "bad"), url.split("#")[0], url.replace("#", "?"), url.replace("#k", "#t"),
    url + "&x=y", url + "&k=" + shareKey, url + "&t=", url + "&t=bad", url.replace("#", "/more#"),
    url.replace("go-test", "go-test.evil"), url.replace("https:", "http:"), url.replace("go-test", "user@go-test")]) {
    assert.equal(parse(bad), null);
  }
});

test("each host targets only its custodian, copy keeps capabilities in the fragment", () => {
  for (const [host, network, origin] of [
    ["go.vout.app", "mainnet", "https://ln.vout.app"],
    ["go-test.vout.app", "testnet4", "https://ln-testnet4.vout.app"],
  ]) {
    assert.equal(links.networkForHost(host), network);
    assert.equal(links.custodianOrigin(network), origin);
    const target = { ...link, network, token };
    assert.equal(links.copyUrl(target), `https://${host}/r/${packetId}#k=${shareKey}&t=${token}`);
    assert.deepEqual(parse(links.copyUrl(target)), target);
    assert.equal(links.handoffUrl(target), `vout://redpacket?id=${packetId}&k=${shareKey}&t=${token}&n=${network}`);
  }
  assert.equal(links.networkForHost("vout.app"), null);
  assert.equal(links.custodianOrigin("unknown"), null);
});

function store() {
  const values = new Map();
  return { setItem: (k, v) => values.set(k, v), getItem: k => values.get(k) ?? null, removeItem: k => values.delete(k) };
}

test("only matching saved holds are reused, amounts remain exact", () => {
  const storage = store();
  links.saveResult(storage, link, { ...result, state: "held" });
  assert.deepEqual(links.restoreResult(storage, link), result);
  for (const changed of [{ network: "mainnet" }, { packetId: "other" }, { token: "C".repeat(43) }]) {
    assert.equal(links.restoreResult(storage, { ...link, ...changed }), null);
  }
  storage.setItem(links.storageKey(link), "invalid");
  assert.equal(links.restoreResult(storage, link), null);
  assert.equal(links.packetAmount(result, result.amountBaseUnits), "1,234 sats");
  assert.equal(links.packetAmount({ asset: "rgb", precision: 8, ticker: "RGB" }, "12345678912345678901234567"), "123,456,789,123,456,789.01234567 RGB");
});

test("custodian errors select specific copy", () => {
  for (const [code, key] of Object.entries({
    red_packet_not_found: "invalid", client_address_required: "address", link_turnstile_failed: "verificationFailed",
    link_turnstile_unavailable: "verificationUnavailable", link_reserve_limit: "limited", link_packet_token_used: "used",
    link_packet_released: "released", red_packet_already_claimed: "claimed", red_packet_links_unavailable: "unavailable",
    red_packet_expired: "expired", red_packet_exhausted: "exhausted", red_packet_refunded: "refunded",
    red_packet_sender_cannot_claim: "sender", red_packet_claim_limit: "claimLimit", red_packet_create_limit: "createLimit",
    red_packet_new_member: "newMember", red_packet_publishing: "publishing", red_packet_forbidden: "forbidden",
    red_packet_conflict: "conflict", red_packet_abandoned: "abandoned", network_mismatch: "network", unknown: "unavailable",
  })) assert.equal(links.errorCopyKey(code), key);
});

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
test("packet routes replace the restrictive global CSP and keep the other routes isolated", () => {
  const headers = read("public/_headers");
  assert.match(headers.split("\n\n")[0], /connect-src 'none'/);
  for (const path of ["/r/*", "/redpacket/*"]) {
    const block = headers.split("\n\n").find(rule => rule.startsWith(path + "\n"));
    assert.match(block, /! Content-Security-Policy\n +Content-Security-Policy:/);
    for (const directive of ["connect-src", "frame-src", "script-src"]) {
      const sources = block.split(directive)[1].split(";")[0].split(" ");
      assert.ok(sources.includes("https://challenges.cloudflare.com"));
      if (directive === "connect-src") for (const net of ["mainnet", "testnet4"]) assert.ok(sources.includes(links.custodianOrigin(net)));
    }
  }
  assert.match(read("public/_redirects"), /^\/r\/:id\s+\/redpacket\/\s+200$/m);
  assert.deepEqual(JSON.parse(read("public/.well-known/apple-app-site-association")).applinks.details[0].components.map(c => c["/"]), ["/invite/*", "/g/*", "/r/*"]);
});

test("view and reserve post JSON and retry a dropped reply with the same reservation", async () => {
  const calls = [];
  const fetch = async (path, options) => {
    calls.push({ path, body: JSON.parse(options.body), method: options.method, type: options.headers["content-type"] });
    if (calls.length === 2) throw new Error("lost response");
    return { ok: true, json: async () => path.endsWith("/view")
      ? { packet: { ...result, id: packetId, network: link.network, blessing: "Hi", totalBaseUnits: "1234000", count: 1, remaining: 1, state: "open", turnstile: true } }
      : { hold: { ...result, state: "held" } } };
  };
  const { packet } = await links.requestPacket(fetch, link, "view");
  assert.ok(links.validView(packet, link));
  assert.equal(links.validView(packet, { ...link, network: "mainnet" }), false);
  assert.deepEqual(calls[0].body, { network: link.network, k: shareKey });
  const fields = { reservationId: packetId, turnstile: "challenge" };
  const { hold } = await links.requestPacket(fetch, link, "reserve", fields);
  assert.deepEqual(links.holdResult(hold), result);
  assert.equal(calls.length, 3);
  assert.deepEqual(calls[1], calls[2]);
  assert.deepEqual(calls[1], { path: `https://ln-testnet4.vout.app/v1/red-packets/${packetId}/reserve`,
    method: "POST", type: "application/json", body: { network: link.network, k: shareKey, ...fields } });
});

test("only an open packet can start a new reservation and required verification fails closed", () => {
  const packet = { state: "open", turnstile: true };
  assert.equal(links.reservationState(packet, ""), "verificationUnavailable");
  assert.equal(links.reservationState(packet, "public"), "verify");
  assert.equal(links.reservationState({ ...packet, turnstile: false }, ""), "ready");
  for (const state of ["expired", "exhausted"]) {
    assert.equal(links.reservationState({ ...packet, state }, ""), state);
    assert.equal(links.reservationState({ ...packet, state }, "", packetId), "resume");
    assert.equal(links.reservationState({ ...packet, state }, "", packetId, token), "collect");
  }
});
