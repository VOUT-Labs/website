function prefersChinese(headers) {
  const languages = headers.get("Accept-Language") || "";
  let best = 0;
  let chinese = false;
  let excluded = false;
  for (const entry of languages.split(",")) {
    const [language, weight = "1"] = entry.trim().split(/\s*;\s*q=/i);
    const quality = Number(weight);
    if (quality === 0 && /^zh(?:-|$)/i.test(language)) excluded = true;
    if (language && language !== "*" && quality > best && quality <= 1) {
      best = quality;
      chinese = /^zh(?:-|$)/i.test(language);
    }
  }
  return best ? chinese : !excluded && /MicroMessenger|WeChat/i.test(headers.get("User-Agent") || "");
}

export async function onRequest({ request, env, next }) {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const zh = prefersChinese(request.headers);
  const path = zh ? "/redpacket/zh/" : "/redpacket/";
  const asset = await env.ASSETS.fetch(new URL(path, request.url), { method: request.method });
  const response = new Response(asset.body, asset);
  response.headers.append("Vary", "Accept-Language, User-Agent");
  response.headers.set("Content-Language", zh ? "zh-CN" : "en");
  return response;
}
