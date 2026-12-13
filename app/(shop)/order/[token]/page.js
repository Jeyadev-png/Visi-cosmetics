import Link from "next/link";
import { notFound } from "next/navigation";
import { q } from "@/lib/db";
import { rupees, orderNo } from "@/lib/money";
import CancelOrder from "@/components/CancelOrder";
import PayNow from "@/components/PayNow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your Order", robots: { index: false }, referrer: "no-referrer" };

const steps = ["placed", "shipped", "delivered"];

export default async function Order({ params }) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/.test(token)) notFound();
  const [o] = await q("select * from orders where token=$1", [token]);
  if (!o) notFound();
  const items = await q("select * from order_items where order_id=$1 order by id", [o.id]);

  const cod = o.method === "cod";
  const badge = { pending: "Awaiting Payment", cancelled: "Order Cancelled", placed: cod ? "Order Placed" : "Payment Confirmed", shipped: "Order Shipped", delivered: "Order Delivered" }[o.status];
  const title = { pending: "Waiting for payment confirmation", cancelled: "This order was cancelled", placed: "Order Confirmed!", shipped: "Your order is on the way", delivered: "Delivered. Enjoy the shine" }[o.status];
  const address = `${o.address}, ${o.area}${o.landmark ? ", Near " + o.landmark : ""}, ${o.city}, ${o.state} - ${o.pincode} (Mobile: ${o.phone})`;
  const paidVia = cod ? "Cash on Delivery" : o.paid ? "Paid via Razorpay" : "Razorpay payment pending";

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 sm:p-12 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F4FDD2] text-[#0A0A0A] border border-[#FF84C3] text-xs font-semibold">
          <span>✓</span>
          <span>{badge}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">{title}</h1>
        <p className="text-sm text-neutral-600 leading-relaxed">
          Thank you for shopping with <strong className="text-[#0A0A0A]">VISI Cosmetics</strong>, {o.name}. Your order <strong className="text-[#0A0A0A]">{orderNo(o.id)}</strong> is recorded. Save this page link to check on it later, or use Track Order with your order number and mobile number.
        </p>

        {o.status === "pending" && (
          <p className="rounded-xl border border-neutral-900 bg-[#FAFAFA] p-4 text-sm font-medium">This page checks for your payment automatically. If money has left your account, wait a minute. Do not pay again. If you have not paid yet, press Pay Now. Unpaid orders are released after 30 minutes.</p>
        )}

        {steps.includes(o.status) && (
          <ol className="flex gap-2 text-xs font-semibold capitalize">
            {steps.map((s, i) => (
              <li key={s} className={"flex-1 border-t-4 pt-2 " + (i <= steps.indexOf(o.status) ? "border-[#FF84C3] text-[#0A0A0A]" : "border-neutral-200 text-neutral-400")}>{s}</li>
            ))}
          </ol>
        )}

        <div className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-5 space-y-3 text-sm">
          <div className="flex justify-between font-semibold text-xs border-b border-neutral-200 pb-2">
            <span>Order {orderNo(o.id)}</span>
            <span>{paidVia}</span>
          </div>
          {items.map((i) => (
            <div key={i.id} className="flex justify-between">
              <span>{i.qty} × {i.label.replace(/ - (.*)$/, " ($1)")}</span>
              <span className="font-semibold">{rupees(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between text-xs text-neutral-600">
            <span>Delivery Charges</span>
            <span className="font-semibold text-[#D6408F]">{o.shipping ? rupees(o.shipping) : "Free Shipping"}</span>
          </div>
          <div className="border-t border-neutral-200 pt-2 flex justify-between font-semibold text-base">
            <span>{o.paid ? "Total Paid" : "Total Payable"}</span>
            <span>{rupees(o.total)}</span>
          </div>
          <div className="border-t border-neutral-200 pt-2 text-xs text-neutral-600">
            <strong className="text-[#0A0A0A]">Delivery Address:</strong> {address}
          </div>
        </div>

        {(o.courier || o.tracking_no) && (
          <div className="rounded-2xl border border-[#FF84C3] bg-[#F4FDD2]/50 p-5 text-sm space-y-1">
            <div className="font-semibold">Shipment</div>
            {o.courier && <div>Courier: {o.courier}</div>}
            {o.tracking_no && <div>Tracking number: <span className="font-semibold">{o.tracking_no}</span></div>}
            {o.tracking_url && /^https?:\/\//i.test(o.tracking_url) && <a href={o.tracking_url} target="_blank" rel="noopener noreferrer" className="inline-block underline underline-offset-4 pt-1">Track with courier</a>}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/" className="btn-primary px-7 py-3 text-xs font-semibold">Continue Shopping</Link>
          <Link href="/track" className="btn-outline px-7 py-3 text-xs font-semibold">Track Order</Link>
          {o.status === "pending" && o.method === "online" && <PayNow token={o.token} />}
          {["pending", "placed"].includes(o.status) && <CancelOrder token={o.token} paid={o.paid} />}
        </div>
        {o.status === "shipped" && <p className="text-xs text-neutral-500">Shipped orders cannot be cancelled here. Write to us if you need help.</p>}
        {o.status === "cancelled" && o.paid && <p className="text-sm text-neutral-700">{o.note.startsWith("Refunded") ? "Your refund has been started. It reaches your account in 5 to 7 working days." : "Your refund is being processed. It reaches your account in 5 to 7 working days."}</p>}
      </div>
    </section>
  );
}
