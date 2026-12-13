"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { rupees, MAX_QTY } from "@/lib/money";
import { PRODUCT_INFO } from "@/lib/content";
import { useShop } from "./ShopProvider";
import Bottle from "./Bottle";
import { softOf } from "@/lib/shade";

const pill = "px-3 py-1 rounded-full border border-neutral-200 bg-[#FAFAFA] text-[#0A0A0A]";

export default function ShopDetail({ product, initialId }) {
  const shades = product.variants;
  const [idx, setIdx] = useState(Math.max(0, shades.findIndex((s) => s.id === initialId)));
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("description");
  const { add } = useShop();
  const router = useRouter();
  const shade = shades[idx];
  const out = shade.stock < 1;
  const max = Math.max(1, Math.min(MAX_QTY, shade.stock));
  const amount = Math.min(qty, max);
  const badge = out ? "Sold Out" : shade.stock <= 5 ? `Only ${shade.stock} left` : "In stock";

  const tabs = {
    description: (
      <div className="space-y-3 text-sm text-neutral-600 leading-relaxed">
        <p>Glassy shine that feels like nothing. Smooth, light, not sticky.</p>
        <div className="pt-2 flex flex-wrap gap-2 text-xs font-medium">
          <span className={pill}>Cruelty free</span>
          <span className={pill}>Paraben free</span>
          <span className={pill}>Vegan</span>
        </div>
      </div>
    ),
    howto: (
      <div className="space-y-2.5 text-sm text-neutral-600 leading-relaxed">
        <p>Glide it across clean lips. One coat is plenty.</p>
      </div>
    ),
    ingredients: (
      <div className="space-y-3 text-sm text-neutral-600 leading-relaxed">
        <p>Polymer gel base. Full ingredient list coming soon.</p>
      </div>
    ),
  };
  const tabNames = [["description", "Description"], ["howto", "How to use"], ["ingredients", "Ingredients"]];

  return (
    <section className="transition-colors duration-500" style={{ backgroundColor: softOf(shade) }}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 mb-8">
        <Link href="/" className="hover:text-[#0A0A0A]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#0A0A0A]">Shop</Link>
        <span>/</span>
        <span className="text-[#0A0A0A] font-semibold">{shade.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-neutral-200 bg-white overflow-hidden">
        <div className="lg:col-span-6 bg-[#FAFAFA] p-7 sm:p-12 border-b lg:border-b-0 lg:border-r border-neutral-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="px-3.5 py-1 rounded-full bg-[#0A0A0A] text-white text-xs font-medium">{badge}</span>
            <span className="text-xs font-semibold text-[#D6408F]">★ {PRODUCT_INFO.rating} ({PRODUCT_INFO.reviews.length} {PRODUCT_INFO.reviews.length === 1 ? "Review" : "Reviews"})</span>
          </div>

          <div className="my-8 py-10 rounded-2xl bg-white border border-neutral-200 relative flex flex-col items-center justify-center">
            {shade.sku && (
              <span className="absolute top-3.5 left-3.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#F4FDD2] text-[#0A0A0A] border border-[#FF84C3]">{shade.sku}</span>
            )}
            <Bottle shade={shade} size="w-48 h-80 sm:w-52 sm:h-96" />
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl border border-neutral-200 shrink-0" style={{ backgroundColor: shade.color }}></div>
              <div>
                <div className="text-xs text-neutral-500">Shade</div>
                <div className="text-sm font-semibold">{shade.name} · <span className="text-[#D6408F]">{shade.finish}</span></div>
              </div>
            </div>
            <span className="text-xs text-neutral-400 hidden sm:inline">{PRODUCT_INFO.volume}</span>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-12 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b border-neutral-200 pb-6">
              <div className="text-xs font-medium text-[#D6408F]">{product.name}</div>
              <div className="flex items-baseline justify-between gap-4 mt-1">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold">{shade.name}</h1>
                <div className="font-display text-2xl sm:text-3xl font-semibold shrink-0">{rupees(shade.price)}</div>
              </div>
              <p className="text-xs text-neutral-500 mt-2">{PRODUCT_INFO.volume}{shade.sku ? ` · ${shade.sku}` : ""}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium">
                <span>Shade: <strong className="text-[#D6408F]">{shade.name}</strong></span>
                <span className="text-neutral-500">{idx + 1} of {shades.length}</span>
              </div>
              <div className="grid grid-cols-5 gap-2.5">
                {shades.map((s, i) => (
                  <button key={s.id} onClick={() => { setIdx(i); setQty(1); }} aria-pressed={i === idx}
                    className={"group p-1.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-colors " + (i === idx ? "border-[#0A0A0A] bg-[#F4FDD2] ring-1 ring-[#FF84C3]" : "border-neutral-200 bg-white hover:border-neutral-400")}>
                    <span className={"w-full h-10 rounded-xl border border-neutral-200 block " + (s.stock < 1 ? "opacity-40" : "")} style={{ backgroundColor: s.color }}></span>
                    <span className="text-[10px] font-semibold truncate w-full text-center">{s.stock < 1 ? "Sold out" : s.name}</span>
                  </button>
                ))}
              </div>
              <p className="text-sm text-neutral-600 rounded-2xl bg-[#FAFAFA] border border-neutral-200 p-4 leading-relaxed">
                <strong className="font-semibold text-xs text-[#0A0A0A] block mb-1">{shade.name} · {shade.finish}</strong>
                {shade.blurb}
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <div className="flex items-center justify-between sm:justify-start rounded-full border border-neutral-300 px-2">
                <button aria-label="Decrease quantity" disabled={out} onClick={() => setQty(Math.max(1, amount - 1))} className="w-10 h-11 font-semibold hover:text-[#D6408F]">−</button>
                <span className="px-4 font-semibold text-sm">{amount}</span>
                <button aria-label="Increase quantity" disabled={out || amount >= max} onClick={() => setQty(Math.min(max, amount + 1))} className="w-10 h-11 font-semibold hover:text-[#D6408F]">+</button>
              </div>
              <button disabled={out} onClick={() => add(shade.id, amount, true) && router.push("/checkout")} className="flex-1 btn-turquoise py-3.5 px-5 text-sm font-semibold">
                {out ? "Sold out" : `Buy now · ${rupees(shade.price * amount)}`}
              </button>
              <button disabled={out} onClick={() => add(shade.id, amount)} className="flex-1 btn-primary py-3.5 px-5 text-sm font-medium">Add to bag</button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-200">
            <div className="flex border-b border-neutral-200 mb-4 gap-6 text-xs font-semibold">
              {tabNames.map(([key, label]) => (
                <button key={key} onClick={() => setTab(key)} className={"pb-2.5 border-b-2 " + (tab === key ? "border-[#FF84C3] text-[#0A0A0A]" : "border-transparent text-neutral-500 hover:text-[#0A0A0A]")}>{label}</button>
              ))}
            </div>
            <div>{tabs[tab]}</div>
          </div>
        </div>
      </div>

      <div className="mt-10 rounded-3xl border border-neutral-200 bg-white p-7 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-200 pb-4">
          <h2 className="font-display text-2xl font-semibold">Reviews</h2>
          <span className="text-xs font-semibold text-[#D6408F]">{PRODUCT_INFO.rating} / 5</span>
        </div>
        {PRODUCT_INFO.reviews.map((r) => (
          <div key={r.name} className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#0A0A0A]">{r.name}</span>
              <span className="text-xs font-semibold text-[#D6408F]">★★★★★</span>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">"{r.text}"</p>
          </div>
        ))}
      </div>
    </div>
    </section>
  );
}
