import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { transformSync } from "next/dist/build/swc/index.js";

import { APP_STORE_URL, APK_URL, configuredDownloads } from "../lib/download-url.js";
import { invitationFromPath } from "../lib/invitation.js";

const compiled = transformSync(readFileSync(new URL("../pages/invite.js", import.meta.url), "utf8"), {
  disableNextSsg: true,
  jsc: { parser: { syntax: "ecmascript", jsx: true }, transform: { react: { runtime: "automatic" } } },
  module: { type: "commonjs" },
}).code;

function page(pathname, apk = APK_URL) {
  const state = [], effects = [], copied = [];
  let cursor = 0, initialized = false;
  const jsx = (type, props) => ({ type, props });
  const dependencies = {
    react: {
      useState(initial) {
        const index = cursor++;
        if (!(index in state)) state[index] = initial;
        return [state[index], value => { state[index] = value; }];
      },
      useEffect(effect) { if (!initialized) effects.push(effect); },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "../components/chrome": { Brand: "Brand" },
    "../components/page-meta": { PageMeta: "PageMeta" },
    "../lib/invitation": { invitationFromPath },
    "../lib/download-url": { APP_STORE_URL, configuredDownloads: () => configuredDownloads({ testflight: "", apk }) },
  };
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module, exports: module.exports,
    require(name) { assert.ok(name in dependencies, name); return dependencies[name]; },
    window: { location: { pathname } },
    navigator: { clipboard: { async writeText(code) { copied.push(code); } } },
  });
  const props = module.exports.getStaticProps().props;
  const render = () => { cursor = 0; return module.exports.default(props); };
  const descendants = node => Array.isArray(node) ? node.flatMap(descendants)
    : node && typeof node === "object" ? [node, ...descendants(node.props?.children)] : [node];
  render(); initialized = true; effects.splice(0).forEach(effect => effect());
  return { copied, nodes: () => descendants(render()), props };
}

for (const [path, code, appHref] of [
  ["/invite/ABCD2345", "abcd2345", "vout://invite?code=abcd2345"],
  ["/g/qazr2345", "qazr2345", "vout://g/qazr2345"],
]) test(`${path} keeps the original invitation while downloads open separately`, async () => {
  const app = page(path), nodes = app.nodes();
  const links = nodes.filter(node => node?.type === "a");
  assert.ok(links.some(node => node.props.href === appHref));
  assert.equal(links.some(node => node.props.href === "/#download"), false);
  for (const destination of [APP_STORE_URL, APK_URL]) {
    const link = links.find(node => node.props.href === destination);
    assert.ok(link); assert.equal(link.props.target, "_blank"); assert.equal(link.props.rel, "noopener noreferrer");
  }
  const text = nodes.filter(node => typeof node === "string").join(" ");
  assert.match(text, /return to this page and choose Continue invitation in VOUT/);
  assert.match(text, /Installing the app alone does not apply this invitation/);
  await nodes.find(node => node?.type === "button").props.onClick();
  assert.deepEqual(app.copied, [code]);
  assert.ok(app.nodes().some(node => node?.type === "a" && node.props.href === appHref));
});

test("unavailable APK and invalid invitations never produce fake install or continue actions", () => {
  const app = page("/invite/contains0", "");
  const links = app.nodes().filter(node => node?.type === "a");
  assert.equal(app.props.downloads.apk, "");
  assert.ok(links.some(node => node.props.href === APP_STORE_URL));
  assert.equal(links.some(node => node.props.href?.startsWith("vout:")), false);
  assert.equal(links.some(node => node.props.href === APK_URL || node.props.href === ""), false);
  assert.equal(app.nodes().some(node => node?.type === "button"), false);
});
