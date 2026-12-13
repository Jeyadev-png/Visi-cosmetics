import crypto from "node:crypto";
import { Fail } from "./http";

export const onlineEnabled = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

export async function createRzpOrder(amount, receipt) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { authorization: `Basic ${auth}`, "content-type": "application/json" },
    body: JSON.stringify({ amount, currency: "INR", receipt }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);
  if (!res?.ok) throw new Fail("Payment service is unavailable. Try again or choose cash on delivery.", 502);
  return (await res.json()).id;
}

export async function refundPayment(paymentId, amount) {
  if (!onlineEnabled() || !paymentId) return null;
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
    method: "POST",
    headers: { authorization: `Basic ${auth}`, "content-type": "application/json" },
    body: JSON.stringify({ amount, speed: "normal" }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => null);
  if (!res) return null;
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.id) return data.id;
  if (/already.*refund/i.test(data?.error?.description || "")) return "already";
  console.error("Refund failed:", data?.error?.description);
  return null;
}

export function validSignature(payload, signature, secret) {
  if (!secret || !signature) return false;
  const expected = Buffer.from(crypto.createHmac("sha256", secret).update(payload).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}
