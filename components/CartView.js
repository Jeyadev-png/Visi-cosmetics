"use client";
import Link from "next/link";
import { rupees, MAX_QTY } from "@/lib/money";
import { PRODUCT_INFO } from "@/lib/content";
import { codeOf } from "@/lib/shade";
import { useShop } from "./ShopProvider";

export default function CartView({ payNote }) {
  const { lines, live, subtotal, shipping, total, setQty, remove, ready, variants } = useShop();
  const shipLabel = shipping ? rupees(shipping) : "Free Shipping";
  const first = variants[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">Bag</h1>
        </div>
        <Link href="/shop" className="text-xs font-semibold text-[#D6408F] hover:underline">Keep shopping</Link>
      </div>

      {!ready ? (
        <div className="min-h-64"></div>
      ) : lines.length === 0 ? (
        <div className="my-12 rounded-3xl border border-neutral-200 bg-[#FAFAFA] p-12 text-center space-y-5">
          <img src="/images/flower.png" alt="" width="98" height="97" className="spin-slow w-20 mx-auto" />
          <h2 className="font-display text-2xl font-semibold">Your bag is empty.</h2>
          <p className="text-sm text-neutral-600">{variants.length} shades{first ? `, ${rupees(first.price)} each` : ""}. Free shipping.</p>
          <Link href="/shop" className="btn-primary px-8 py-3.5 text-sm font-medium">Shop lip gloss</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-neutral-200 divide-y divide-neutral-200 bg-white overflow-hidden">
            {lines.map(({ v, qty, want, soldOut, lineTotal }) => (
              <div key={v.id} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={"w-16 h-20 rounded-xl border border-neutral-200 shrink-0 flex items-center justify-center " + (soldOut ? "opacity-40" : "")} style={{ backgroundColor: v.color }}>
                    <span className="text-[10px] font-semibold bg-white px-2 py-0.5 rounded-full">{codeOf(v, variants.indexOf(v))}</span>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#D6408F]">{v.product}</div>
                    <h3 className="font-display text-lg font-semibold">{v.name}</h3>
                    <div className="text-sm text-neutral-600">{v.finish} · {PRODUCT_INFO.volume}</div>
                    <div className="text-xs text-neutral-500 mt-1">{rupees(v.price)} each</div>
                    {soldOut && <div className="text-xs font-semibold text-[#0A0A0A] mt-1">Sold out. Remove it to continue.</div>}
                    {!soldOut && want > qty && <div className="text-xs font-semibold text-[#0A0A0A] mt-1">Only {qty} available</div>}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                  {!soldOut && (
                    <div className="flex items-center rounded-full border border-neutral-300 px-1.5">
                      <button aria-label={`Remove one ${v.name}`} onClick={() => setQty(v.id, qty - 1)} className="w-8 h-8 font-semibold hover:text-[#D6408F]">−</button>
                      <span className="px-3 text-xs font-semibold">{qty}</span>
                      <button aria-label={`Add one ${v.name}`} disabled={qty >= Math.min(MAX_QTY, v.stock)} onClick={() => setQty(v.id, qty + 1)} className="w-8 h-8 font-semibold hover:text-[#D6408F]">+</button>
                    </div>
                  )}
                  <div className="font-display font-semibold text-base w-20 text-right">{soldOut ? "—" : rupees(lineTotal)}</div>
                  <button onClick={() => remove(v.id)} aria-label={`Remove ${v.name}`} className="text-xs text-neutral-400 hover:text-[#0A0A0A] p-1">✕</button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold border-b border-neutral-200 pb-3">Price Details</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Subtotal</span>
                <span className="font-semibold">{rupees(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Shipping</span>
                <span className="font-semibold text-[#D6408F]">{shipLabel}</span>
              </div>
            </div>
            <div className="border-t border-neutral-200 pt-4 flex justify-between items-baseline">
              <span className="font-semibold text-sm">Total</span>
              <span className="font-display font-semibold text-2xl">{rupees(total)}</span>
            </div>
            {live.length ? (
              <Link href="/checkout" className="w-full btn-turquoise py-3.5 text-sm font-semibold">Proceed to Checkout →</Link>
            ) : (
              <button disabled className="w-full btn-turquoise py-3.5 text-sm font-semibold">Proceed to Checkout →</button>
            )}
            <div className="text-[11px] text-neutral-500 text-center">{payNote}</div>
          </div>
        </div>
      )}
    </section>
  );
}
