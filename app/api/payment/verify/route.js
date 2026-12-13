import { handle, sameOrigin, Fail } from "@/lib/http";
import { validSignature } from "@/lib/razorpay";
import { siteUrl } from "@/lib/site";
import { markPaid } from "@/lib/orders";

export const POST = handle(async (req) => {
  sameOrigin(req);
  const b = await req.json().catch(() => ({}));
  if (!validSignature(`${b.razorpay_order_id}|${b.razorpay_payment_id}`, b.razorpay_signature, process.env.RAZORPAY_KEY_SECRET))
    throw new Fail("Payment could not be verified");
  await markPaid(b.razorpay_order_id, b.razorpay_payment_id, siteUrl(req));
});
