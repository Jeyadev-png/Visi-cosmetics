"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import HScroll from "./HScroll";
import ShadeCard from "./ShadeCard";
import ScrollImage from "./ScrollImage";
import MediaTile from "./MediaTile";
import Reveal from "./Reveal";

const side = (on) => "block w-full text-left text-[11px] uppercase tracking-[0.1em] py-1.5 transition-colors " + (on ? "text-[#0A0A0A] font-semibold" : "text-neutral-500 hover:text-[#0A0A0A]");

export default function ShopBrowser({ products, banner }) {
  const [shade, setShade] = useState("all");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState("featured");
  const [openFilters, setOpenFilters] = useState(false);

  const all = useMemo(() => products.flatMap((p) => p.variants.map((v) => ({ ...v, slug: p.slug }))), [products]);
  const items = useMemo(() => {
    let list = all;
    if (shade !== "all") list = list.filter((v) => v.id === shade);
    if (inStock) list = list.filter((v) => v.stock > 0);
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [all, shade, inStock, sort]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-neutral-200">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-8 pt-10 sm:pt-16 pb-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6">
            <h1 className="font-display font-medium uppercase leading-[0.95] text-[clamp(3rem,9vw,8rem)] rise">Meet our</h1>
            <div className="serif text-[clamp(3rem,9vw,8rem)] leading-[0.9] rise md:ml-[18%]" style={{ "--delay": "0.15s" }}>lineup</div>
          </div>
          <ScrollImage className="md:col-span-6 aspect-[16/10] rounded-sm bg-[#F4FDD2]" from={1.2}>
            <MediaTile item={banner} tone="#F4FDD2" alt="" className="w-full h-full object-[70%_40%]" />
          </ScrollImage>
        </div>
      </section>

      <section className="max-w-[1500px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="lg:col-span-2">
          <button onClick={() => setOpenFilters(!openFilters)} className="lg:hidden text-[11px] uppercase tracking-[0.12em] border border-neutral-300 rounded-full px-5 py-2 mb-4" aria-expanded={openFilters}>Filters</button>
          <div className={(openFilters ? "block" : "hidden") + " lg:block space-y-6 text-sm"}>
            <div className="hidden lg:block text-[11px] uppercase tracking-[0.12em] text-neutral-400">Filters</div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.12em] border-b border-neutral-200 pb-2 mb-2">Shade</div>
              <button onClick={() => setShade("all")} className={side(shade === "all")}>All shades</button>
              {all.map((v) => <button key={v.id} onClick={() => setShade(v.id)} className={side(shade === v.id)}>{v.name}</button>)}
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.12em] border-b border-neutral-200 pb-2 mb-2">Availability</div>
              <button onClick={() => setInStock(!inStock)} aria-pressed={inStock} className={side(inStock)}>{inStock ? "In stock only" : "Show all"}</button>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.12em] border-b border-neutral-200 pb-2 mb-2">Sort</div>
              {[["featured", "Featured"], ["low", "Price low to high"], ["high", "Price high to low"]].map(([k, t]) => <button key={k} onClick={() => setSort(k)} className={side(sort === k)}>{t}</button>)}
            </div>
          </div>
        </aside>

        <div className="lg:col-span-10 min-w-0">
          <Reveal>
            <h2 className="font-display text-2xl sm:text-4xl text-neutral-500 leading-tight">For shiny, comfortable lips,<br /><span className="serif text-[#0A0A0A]">pick your shade</span></h2>
          </Reveal>
          <div className="mt-6">
            {items.length === 0 ? (
              <div className="rounded-sm border border-neutral-200 bg-[#FAFAFA] p-12 text-center text-sm text-neutral-600">Nothing matches. <button onClick={() => { setShade("all"); setInStock(false); }} className="underline">Clear filters</button></div>
            ) : (
              <HScroll label="Shades">
                {items.map((v, i) => <ShadeCard key={v.id} shade={v} slug={v.slug} i={all.findIndex((x) => x.id === v.id)} className="snap-start shrink-0 w-[72%] sm:w-[300px]" />)}
              </HScroll>
            )}
          </div>
          <div className="mt-10 text-sm text-neutral-600 flex items-center gap-3">
            <span className="w-8 h-px bg-neutral-400"></span>Free shipping on every order. <Link href="/faqs" className="underline">FAQs</Link>
          </div>
        </div>
      </section>
    </>
  );
}
