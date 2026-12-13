"use client";
import Link from "next/link";
import { useEffect } from "react";
import { rupees } from "@/lib/money";
import { useShop } from "./ShopProvider";

export default function CartDrawer() {
  const { drawer, setDrawer, live, subtotal, shipping, total, count, setQty, remove } = useShop();

  useEffect(() => {
    if (!drawer) return;
    window.__lenis?.stop();
    const key = (e) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
      window.__lenis?.start();
    };
  }, [drawer, setDrawer]);

  const close = () => setDrawer(false);

  return (
    <div className={"fixed inset-0 z-50 " + (drawer ? "" : "pointer-events-none")} aria-hidden={!drawer}>
      <div onClick={close} className={"absolute inset-0 bg-black/40 transition-opacity duration-300 " + (drawer ? "opacity-100" : "opacity-0")}></div>
      <aside role="dialog" aria-label="Your bag" className={"absolute right-0 top-0 h-full w-full max-w-sm bg-white shadow-xl flex flex-col transition-transform duration-300 " + (drawer ? "translate-x-0" : "translate-x-full")}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
          <h2 className="font-display text-xl font-medium">Cart<sup className="text-xs text-neutral-500 ml-0.5">({count})</sup></h2>
          <button onClick={close} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-[#F4FDD2] text-lg">✕</button>
        </div>

        {live.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
            <img src="/images/flower.png" alt="" width="98" height="97" className="spin-slow w-16" />
            <p className="text-sm text-neutral-600">Nothing here yet.</p>
            <Link href="/shop" onClick={close} className="btn-primary px-7 py-3 text-xs font-semibold">Shop lip gloss</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y divide-neutral-200">
              {live.map(({ v, qty, lineTotal }) => (
                <div key={v.id} className="p-5 flex gap-4">
                  <div className="w-14 h-16 rounded-xl border border-neutral-200 shrink-0" style={{ backgroundColor: v.color }}></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <div className="font-semibold text-sm truncate">{v.name}</div>
                      <div className="font-semibold text-sm">{rupees(lineTotal)}</div>
                    </div>
                    <div className="text-xs text-neutral-500">{v.product}</div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-neutral-300 text-sm">
                        <button aria-label="Less" onClick={() => setQty(v.id, qty - 1)} className="w-8 h-8 hover:text-[#D6408F]">−</button>
                        <span className="w-6 text-center font-semibold text-xs">{qty}</span>
                        <button aria-label="More" onClick={() => setQty(v.id, qty + 1)} className="w-8 h-8 hover:text-[#D6408F]">+</button>
                      </div>
                      <button onClick={() => remove(v.id)} className="text-xs text-neutral-500 hover:text-[#0A0A0A] underline">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-neutral-200 p-5 space-y-3">
              <div className="flex justify-between text-sm"><span className="text-neutral-600">Subtotal</span><span>{rupees(subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-neutral-600">Shipping</span><span className="font-semibold text-[#D6408F]">{shipping ? rupees(shipping) : "Free"}</span></div>
              <div className="flex justify-between font-display font-semibold text-lg pt-2 border-t border-neutral-200"><span>Total</span><span>{rupees(total)}</span></div>
              <Link href="/checkout" onClick={close} className="cta-bar !bg-[#0A0A0A] !text-white"><span className="flex-1 text-center">Continue to checkout</span><span className="go !bg-[#D7FB5D]">→</span></Link>
              <Link href="/cart" onClick={close} className="w-full btn-outline py-3 text-xs font-medium block">View bag</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
