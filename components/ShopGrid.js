"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { rupees } from "@/lib/money";
import ShadeActions from "./ShadeActions";
import Bottle from "./Bottle";
import Reveal from "./Reveal";

const chip = (on) => "px-4 py-2 rounded-full border text-xs font-medium transition-colors " + (on ? "bg-[#0A0A0A] text-white border-[#0A0A0A]" : "bg-white border-neutral-300 hover:border-[#FF84C3]");

export default function ShopGrid({ products }) {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("featured");
  const [inStock, setInStock] = useState(false);

  const items = useMemo(() => {
    let list = products.flatMap((p) => p.variants.map((v) => ({ ...v, product: p.name, slug: p.slug })));
    if (filter !== "all") list = list.filter((i) => i.slug === filter);
    if (inStock) list = list.filter((i) => i.stock > 0);
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, filter, sort, inStock]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-8">
        <div className="space-y-1">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">Shop</h1>
          <p className="text-sm text-neutral-600">{items.length} {items.length === 1 ? "item" : "items"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {products.length > 1 && (
            <>
              <button onClick={() => setFilter("all")} className={chip(filter === "all")}>All</button>
              {products.map((p) => <button key={p.slug} onClick={() => setFilter(p.slug)} className={chip(filter === p.slug)}>{p.name}</button>)}
            </>
          )}
          <button onClick={() => setInStock(!inStock)} aria-pressed={inStock} className={chip(inStock)}>In stock</button>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="px-4 py-2 rounded-full border border-neutral-300 bg-white text-xs font-medium focus:outline-none focus:border-[#FF84C3]">
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-12 text-center text-sm text-neutral-600">Nothing matches. Clear a filter.</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {items.map((i, n) => (
            <Reveal key={i.id} delay={(n % 4) * 60}>
              <div className="pop h-full rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 flex flex-col justify-between hover:border-[#FF84C3]">
                <div>
                  <Link href={`/shop/${i.slug}?shade=${i.id}`} className="block rounded-xl bg-[#FAFAFA] border border-neutral-200 py-5 relative overflow-hidden" aria-label={i.name}>
                    {i.stock < 1 && <span className="absolute top-2.5 left-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#0A0A0A] text-white z-10">Sold out</span>}
                    {i.stock > 0 && i.stock <= 5 && <span className="absolute top-2.5 left-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F4FDD2] border border-[#FF84C3] z-10">{i.stock} left</span>}
                    <Bottle shade={i} size="w-20 h-36 sm:w-24 sm:h-44" />
                  </Link>
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-semibold leading-tight">{i.name}</h2>
                      <div className="text-xs text-neutral-500 mt-0.5">{i.product}</div>
                    </div>
                    <div className="font-semibold text-sm shrink-0">{rupees(i.price)}</div>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                    <span className="w-3 h-3 rounded-full border border-neutral-300" style={{ backgroundColor: i.color }}></span>
                    {i.finish}
                  </div>
                </div>
                <ShadeActions id={i.id} slug={i.slug} soldOut={i.stock < 1} />
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
