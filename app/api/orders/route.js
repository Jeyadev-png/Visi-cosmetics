import { q, tx } from "@/lib/db";
import { handle, sameOrigin, limit, ip, Fail } from "@/lib/http";
import { orderSchema, createOrder, expireStale, restock } from "@/lib/orders";
import { onlineEnabled, createRzpOrder } from "@/lib/razorpay";
import { codEnabled } from "@/lib/settings";
import { siteUrl } from "@/lib/site";
import { sendInvoice } from "@/lib/mail";
import { requireCustomer } from "@/lib/customer";

export const POST = handle(async (req) => {
  sameOrigin(req);
  const me = await requireCustomer();
  await limit("order:" + ip(req), 20, 10);
  const data = { ...orderSchema.parse(await req.json().catch(() => ({}))), customerId: me.id };
  if (data.method === "online" && !onlineEnabled()) throw new Fail("Online payment is not available right now");
  if (data.method === "cod" && !codEnabled()) throw new Fail("Cash on delivery is not available. Please pay online.");
  if (data.method === "cod") await limit("cod:" + data.phone, 5, 60);
  await expireStale();
  const order = await createOrder(data);
  if (order.status === "cancelled") throw new Fail("That attempt expired. Please place the order again.", 409);
  if (order.method === "cod" || order.paid) {
    await sendInvoice(order.id, siteUrl(req)).catch(() => {});
    return { token: order.token };
  }
  let rzp = order.rzp_order_id;
  if (!rzp) {
    try {
      rzp = await createRzpOrder(order.total, "VC" + (1000 + order.id));
    } catch (e) {
      await tx(async (run) => {
        const [o] = await run("update orders set status='cancelled', note='Payment service error' where id=$1 and status='pending' and rzp_order_id is null returning id", [order.id]);
        if (o) await restock(run, o.id);
      });
      throw e;
    }
    await q("update orders set rzp_order_id=$2 where id=$1", [order.id, rzp]);
  }
  return { token: order.token, pay: { key: process.env.RAZORPAY_KEY_ID, orderId: rzp, amount: order.total } };
});
