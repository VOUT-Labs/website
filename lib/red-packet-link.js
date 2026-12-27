const networks = {
  mainnet: { host: "go.vout.app", origin: "https://ln.vout.app" },
  testnet4: { host: "go-test.vout.app", origin: "https://ln-testnet4.vout.app" },
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const capability = /^[A-Za-z0-9_-]{43}$/;

export function networkForHost(host) {
  return Object.keys(networks).find(network => networks[network].host === host) ?? null;
}

export function custodianOrigin(network) {
  return networks[network]?.origin ?? null;
}

export function parseRedPacketLink({ protocol, host, pathname, search, hash, username, password }) {
  const network = networkForHost(host);
  const [, route, packetId, extra] = pathname.split("/");
  if (protocol !== "https:" || username || password || search || !network || route !== "r" ||
      !uuid.test(packetId) || extra !== undefined || !hash.startsWith("#")) return null;
  const params = new URLSearchParams(hash.slice(1));
  const shareKey = params.get("k"), token = params.get("t");
  if ([...params].length !== (token === null ? 1 : 2) || !capability.test(shareKey) ||
      (token !== null && !capability.test(token))) return null;
  return { network, packetId, shareKey, ...(token && { token }) };
}

export function handoffUrl({ network, packetId, shareKey, token }) {
  return `vout://redpacket?id=${packetId}&k=${shareKey}${token ? "&t=" + token : ""}&n=${network}`;
}

export function copyUrl({ network, packetId, shareKey, token }) {
  return `https://${networks[network].host}/r/${packetId}#k=${shareKey}${token ? "&t=" + token : ""}`;
}

function validAmount(value, units) {
  return typeof value.asset === "string" && value.asset.length > 0 && typeof value.ticker === "string" &&
    value.ticker.length > 0 && Number.isInteger(value.precision) && value.precision >= 0 && value.precision <= 38 &&
    typeof units === "string" && /^[1-9]\d{0,38}$/.test(units) && BigInt(units) < (1n << 128n) &&
    (value.asset !== "btc" || (value.precision === 0 && BigInt(units) % 1000n === 0n));
}

export function packetAmount(value, units) {
  const scale = value.asset === "btc" ? 3 : value.precision;
  const digits = units.padStart(scale + 1, "0");
  const whole = digits.slice(0, digits.length - scale).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const fraction = digits.slice(digits.length - scale).replace(/0+$/, "");
  return `${whole}${fraction ? "." + fraction : ""} ${value.asset === "btc" ? "sats" : value.ticker}`;
}

export function validView(packet, link) {
  return packet?.id === link.packetId && packet.network === link.network &&
    validAmount(packet, packet.totalBaseUnits) && typeof packet.blessing === "string" &&
    Number.isInteger(packet.count) && packet.count >= 1 && packet.count <= 100 &&
    Number.isInteger(packet.remaining) && packet.remaining >= 0 && packet.remaining <= packet.count &&
    ["open", "expired", "exhausted"].includes(packet.state) && typeof packet.turnstile === "boolean";
}

export function holdResult(value) {
  if (typeof value?.token !== "string" || !capability.test(value.token) ||
      !validAmount(value, value.amountBaseUnits) || !Number.isSafeInteger(value.holdUntil) ||
      value.holdUntil <= 0 || value.holdUntil > 8640000000000) return null;
  const { token, amountBaseUnits, holdUntil, asset, ticker, precision } = value;
  return { token, amountBaseUnits, holdUntil, asset, ticker, precision };
}

export function storageKey({ network, packetId }) {
  return `vout.redpacket.${network}.${packetId}`;
}

export function saveResult(storage, link, result) {
  storage.setItem(storageKey(link), JSON.stringify(holdResult(result)));
}

export function restoreResult(storage, link) {
  try {
    const result = holdResult(JSON.parse(storage.getItem(storageKey(link))));
    return link.token && link.token !== result?.token ? null : result;
  } catch {
    return null;
  }
}

const errors = {
  red_packet_not_found: "invalid",
  client_address_required: "address",
  link_turnstile_failed: "verificationFailed",
  link_turnstile_unavailable: "verificationUnavailable",
  link_reserve_limit: "limited",
  link_packet_token_used: "used",
  link_packet_released: "released",
  red_packet_already_claimed: "claimed",
  red_packet_links_unavailable: "unavailable",
  red_packets_unavailable: "unavailable",
  red_packet_expired: "expired",
  red_packet_refunded: "refunded",
  red_packet_exhausted: "exhausted",
  red_packet_sender_cannot_claim: "sender",
  red_packet_new_member: "newMember",
  red_packet_claim_limit: "claimLimit",
  red_packet_create_limit: "createLimit",
  red_packet_publishing: "publishing",
  red_packet_forbidden: "forbidden",
  red_packet_conflict: "conflict",
  red_packet_abandoned: "abandoned",
  red_packet_network_mismatch: "network",
  network_mismatch: "network",
};

export function errorCopyKey(code) {
  return Object.hasOwn(errors, code) ? errors[code] : "unavailable";
}

export function reservationState(packet, siteKey, previous, token) {
  if (token) return "collect";
  if (previous && uuid.test(previous)) return "resume";
  if (packet.state !== "open") return packet.state;
  if (!packet.turnstile) return "ready";
  return siteKey ? "verify" : "verificationUnavailable";
}

export async function requestPacket(fetch, link, action, fields = {}) {
  const url = `${custodianOrigin(link.network)}/v1/red-packets/${link.packetId}/${action}`;
  const body = JSON.stringify({ network: link.network, k: link.shareKey, ...fields });
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, {
        method: "POST", headers: { "content-type": "application/json" }, body,
        credentials: "omit", redirect: "error", signal: controller.signal,
      });
      const data = await response.json();
      if (response.ok && data && typeof data === "object") return data;
      if ((response.status < 500 && response.status !== 408) || data?.error === "red_packet_links_unavailable" || attempt === 2) {
        return { error: data?.error || "unavailable", retryAt: data?.retryAt, transient: response.status >= 500 || response.status === 408 };
      }
    } catch {
      if (attempt === 2) return { error: "unavailable", transient: true };
    } finally {
      clearTimeout(timeout);
    }
    await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
  }
}
