"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { rupees } from "@/lib/money";
import { loadRazorpay } from "@/lib/razorpay-client";
import { useShop } from "./ShopProvider";

const field = "w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#FF84C3]";
const label = "block text-xs font-medium text-neutral-700 mb-1.5";

export default function CheckoutForm({ online, cod, defaults = {} }) {
  const { live, lines, subtotal, shipping, total, ready, clear } = useShop();
  const options = [];
  if (online) options.push(["upi", "UPI (Razorpay)"], ["razorpay", "Other Razorpay Options"]);
  if (cod) options.push(["cod", "Cash on Delivery"]);
  const [method, setMethod] = useState(options[0]?.[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const d = (k) => defaults[k] || "";
  const idem = useRef(null);
  const router = useRouter();
  const sig = JSON.stringify(live.map((l) => [l.v.id, l.qty])) + method;
  useEffect(() => { idem.current = null; }, [sig]);
  const changed = lines.some((l) => l.soldOut || l.want !== l.qty);

  async function submit(e) {
    e.preventDefault();
    if (!method || busy) return;
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(e.target));
    idem.current ||= crypto.randomUUID();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, method: method === "cod" ? "cod" : "online", idem: idem.current, expected: total, items: live.map((l) => ({ id: l.v.id, qty: l.qty })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) { setBusy(false); return router.push("/login?next=/checkout"); }
        if (res.status === 409) router.refresh();
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      const done = () => { clear(); router.push(`/order/${data.token}`); };
      if (!data.pay) return done();
      await loadRazorpay();
      const rzp = new window.Razorpay({
        key: data.pay.key,
        order_id: data.pay.orderId,
        amount: data.pay.amount,
        name: "VISI Cosmetics",
        prefill: { name: form.name, email: form.email, contact: form.phone, ...(method === "upi" ? { method: "upi" } : {}) },
        theme: { color: "#0A0A0A" },
        handler: async (r) => {
          await fetch("/api/payment/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(r) }).catch(() => {});
          done();
        },
        modal: { ondismiss: () => { setBusy(false); setError("Payment was not completed. Press the button to try again."); } },
      });
      rzp.open();
    } catch (err) {
      setError(err.message || "Network problem. Please try again.");
      setBusy(false);
    }
  }

  if (!ready) return <section className="max-w-3xl mx-auto px-4 py-16 min-h-96"></section>;

  if (live.length === 0)
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-5">
        <h1 className="font-display text-3xl font-semibold">No items ready for checkout.</h1>
        <p className="text-sm text-neutral-600">Add your Hydrating Lip Gloss shades to the bag first.</p>
        <Link href="/shop" className="btn-primary px-8 py-3.5 text-sm font-medium">Go to Shop</Link>
      </section>
    );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex items-center justify-between pb-6 border-b border-neutral-200 mb-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#D6408F]">VISI Cosmetics Checkout</span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">Customer Details &amp; Payment</h1>
        </div>
        <Link href="/cart" className="text-xs font-semibold text-[#D6408F] hover:underline">← Back to Bag</Link>
      </div>

      {changed && <p className="mb-6 rounded-xl border border-[#FF84C3] bg-[#F4FDD2]/50 p-4 text-sm" role="status">Your bag was adjusted to match current stock. Sold out items are left out of this order.</p>}
      {error && <p className="mb-6 rounded-xl border border-neutral-900 bg-[#FAFAFA] p-4 text-sm font-medium" role="alert">{error}</p>}

      <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 border-b border-neutral-200 pb-3">
              <span className="w-6 h-6 rounded-full bg-[#D7FB5D] text-xs font-semibold flex items-center justify-center">1</span>
              <h2 className="font-display text-lg font-semibold">Customer &amp; Delivery Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={label}>Full Name *</label>
                <input name="name" defaultValue={d("name")} type="text" required minLength={2} maxLength={80} autoComplete="name" placeholder="Full Name" className={field} />
              </div>
              <div>
                <label className={label}>Mobile Number (10-digit Indian number) *</label>
                <input name="phone" defaultValue={d("phone")} type="tel" required pattern="[6-9][0-9]{9}" maxLength={10} inputMode="numeric" autoComplete="tel-national" title="Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9" placeholder="9876543210" className={field} />
              </div>
            </div>

            <div>
              <label className={label}>Email Address (for order confirmation) *</label>
              <input name="email" defaultValue={d("email")} type="email" required autoComplete="email" placeholder="you@example.com" className={field} />
            </div>

            <div>
              <label className={label}>House Number, Building, or Street Address *</label>
              <input name="address" defaultValue={d("address")} type="text" required minLength={3} maxLength={300} autoComplete="address-line1" placeholder="Flat / House No., Building, Street" className={field} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={label}>Area / Locality *</label>
                <input name="area" defaultValue={d("area")} type="text" required minLength={2} maxLength={80} autoComplete="address-line2" placeholder="Kondapur" className={field} />
              </div>
              <div>
                <label className={label}>Landmark (Optional)</label>
                <input name="landmark" defaultValue={d("landmark")} type="text" maxLength={80} placeholder="Near landmark" className={field} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={label}>City *</label>
                <input name="city" defaultValue={d("city")} type="text" required autoComplete="address-level2" placeholder="Hyderabad" className={field} />
              </div>
              <div>
                <label className={label}>State *</label>
                <input name="state" defaultValue={d("state")} type="text" required autoComplete="address-level1" placeholder="Telangana" className={field} />
              </div>
              <div>
                <label className={label}>PIN Code (6 digits) *</label>
                <input name="pincode" defaultValue={d("pincode")} type="text" required pattern="[1-9][0-9]{5}" maxLength={6} inputMode="numeric" autoComplete="postal-code" title="Please enter a valid 6-digit Indian PIN code" placeholder="500084" className={field} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#D7FB5D] text-xs font-semibold flex items-center justify-center">2</span>
                <h2 className="font-display text-lg font-semibold">{online ? "Razorpay Online Payment" : "Payment"}</h2>
              </div>
              <span className="text-[11px] font-medium text-neutral-500">{cod ? "Online or Cash on Delivery" : "Prepaid Orders Only"}</span>
            </div>

            {options.length === 0 ? (
              <p className="rounded-xl border border-neutral-200 bg-[#FAFAFA] p-4 text-xs text-neutral-600">Payments are not available right now. Please try again later or contact us.</p>
            ) : (
              <>
                {online && (
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Payments on our website are processed through Razorpay. Available payment methods may include UPI and other payment options enabled by our payment provider.
                  </p>
                )}
                <div className={"grid rounded-full border border-neutral-300 p-1 bg-[#FAFAFA] text-xs font-semibold " + (options.length === 3 ? "grid-cols-3" : options.length === 2 ? "grid-cols-2" : "grid-cols-1")} role="radiogroup" aria-label="Payment method">
                  {options.map(([key, text]) => (
                    <button key={key} type="button" role="radio" aria-checked={method === key} onClick={() => setMethod(key)}
                      className={"py-2 rounded-full " + (method === key ? "bg-[#0A0A0A] text-[#D7FB5D]" : "text-neutral-600 hover:text-[#0A0A0A]")}>{text}</button>
                  ))}
                </div>
                <div className="rounded-xl border border-neutral-200 bg-[#FAFAFA] p-4 text-xs text-neutral-600">
                  {method === "cod"
                    ? "Pay in cash when your order is delivered."
                    : method === "upi"
                      ? "You will enter your UPI ID in the secure Razorpay window after you place your order."
                      : "You will complete payment securely via the Razorpay payment gateway upon placing your order."}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-xl font-semibold border-b border-neutral-200 pb-3">Order Summary</h2>
          <div className="space-y-3 divide-y divide-neutral-200">
            {live.map(({ v, qty, lineTotal }) => (
              <div key={v.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full border border-neutral-300 shrink-0" style={{ backgroundColor: v.color }}></span>
                  <span><strong>{qty}×</strong> {v.product} ({v.name})</span>
                </div>
                <span className="font-semibold">{rupees(lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span>{rupees(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Delivery Charges</span>
              <span className="font-semibold text-[#D6408F]">{shipping ? rupees(shipping) : "Free Shipping"}</span>
            </div>
            <div className="flex justify-between font-display font-semibold text-xl pt-2 border-t border-neutral-200">
              <span>Total Payable</span>
              <span>{rupees(total)}</span>
            </div>
          </div>
          <button type="submit" disabled={busy || !method} className="w-full btn-primary py-3.5 text-sm font-medium">
            {busy ? "Please wait..." : method === "cod" ? `Place Order · ${rupees(total)}` : `Pay ${rupees(total)} via Razorpay & Place Order`}
          </button>
        </div>
      </form>
    </section>
  );
}
