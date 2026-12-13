import { handle, Fail } from "@/lib/http";
import { validSignature } from "@/lib/razorpay";
import { siteUrl } from "@/lib/site";
import { markPaid } from "@/lib/orders";

export const POST = handle(async (req) => {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-razorpay-signature"), process.env.RAZORPAY_WEBHOOK_SECRET))
    throw new Fail("Bad signature", 401);
  const body = JSON.parse(raw);
  if (body.event === "order.paid" || body.event === "payment.captured") {
    const p = body.payload.payment.entity;
    if (p.order_id) await markPaid(p.order_id, p.id, siteUrl(req));
  }
});
