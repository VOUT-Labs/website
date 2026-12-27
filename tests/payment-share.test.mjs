import assert from "node:assert/strict";
import test from "node:test";

import { paymentShareFromFragment } from "../lib/payment-share.js";

const fragment = `#v=1&n=testnet4&r=bitcoin&id=11111111-2222-4333-8444-555555555555&k=${"ab".repeat(32)}&e=1800000000&p=bitcoin%3Atb1qexample%3Famount%3D0.0001`;

test("copies the complete original share fragment without normalizing payment or capability bytes", () => {
  assert.equal(paymentShareFromFragment(fragment), `https://vout.app/pay${fragment}`);
  const encoded = fragment.replace("bitcoin%3Atb1qexample%3Famount%3D0.0001", "contract%3Atb%40example%2F100%40beneficiary%2F%3Fendpoint%3Dhttps%253A%252F%252Frgb.vout.app");
  assert.equal(paymentShareFromFragment(encoded), `https://vout.app/pay${encoded}`);
});

test("missing, truncated, duplicate, or non-fragment links do not produce a copy action", () => {
  for (const invalid of [
    "", "#", "#v=1", `https://vout.app/pay${fragment}`,
    fragment.replace(/&k=[^&]+/, ""), `${fragment}&v=1`, `${fragment}&unexpected=value`,
    fragment.replace("v=1", "v=2"), fragment.replace(/&p=.+/, "&p="),
    fragment.replace(/&p=.+/, "&p=%0Aexample"), `${fragment}\n`, `#${"x".repeat(16_385)}`,
  ]) assert.equal(paymentShareFromFragment(invalid), null);
});
