import { q } from "@/lib/db";
import { handle, sameOrigin, limit, ip, Fail } from "@/lib/http";
import { onlineEnabled } from "@/lib/razorpay";

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("pay:" + ip(req), 20, 10);
  const b = await req.json().catch(() => ({}));
  const token = String(b.token || "");
  if (!/^[0-9a-f-]{36}$/.test(token)) throw new Fail("Order not found", 404);
  const [o] = await q("select * from orders where token=$1", [token]);
  if (!o) throw new Fail("Order not found", 404);
  if (o.status === "cancelled") throw new Fail("This order expired. Please place it again.", 409);
  if (o.paid || o.status !== "pending") throw new Fail("This order is already paid", 409);
  if (o.method !== "online" || !o.rzp_order_id || !onlineEnabled()) throw new Fail("Online payment is not available for this order", 409);
  return { pay: { key: process.env.RAZORPAY_KEY_ID, orderId: o.rzp_order_id, amount: o.total, name: o.name, email: o.email, phone: o.phone } };
});
