const PAYMENT_FIELDS = ["v", "n", "r", "id", "k", "e", "p"];

export function paymentShareFromFragment(fragment) {
  if (typeof fragment !== "string" || !fragment.startsWith("#") ||
      fragment.length > 16_384 || /[\u0000-\u0020\u007f]/u.test(fragment)) return null;
  const fields = new URLSearchParams(fragment.slice(1));
  if ([...fields.keys()].length !== PAYMENT_FIELDS.length ||
      PAYMENT_FIELDS.some((key) => fields.getAll(key).length !== 1 || !fields.get(key)) ||
      fields.get("v") !== "1") return null;
  const payment = fields.get("p");
  if (payment.length > 4_096 || payment.trim() !== payment || /[\u0000-\u001f\u007f]/u.test(payment)) return null;
  return `https://vout.app/pay${fragment}`;
}
