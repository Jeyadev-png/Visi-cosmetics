"use client";
import Link from "next/link";
import { useState } from "react";
import { codeOf } from "@/lib/shade";
import Bottle from "./Bottle";

export default function ShadePreview({ shades, volume, slug }) {
  const [i, setI] = useState(0);
  const s = shades[i];
  return (
    <div className="lg:col-span-5 bg-[#FAFAFA] p-7 sm:p-10 flex flex-col justify-between">
      <div className="flex items-center justify-between text-xs font-medium text-neutral-600">
        <strong className="text-[#0A0A0A]">{s.name}</strong>
        <span className="px-3 py-1 rounded-full bg-white border border-neutral-200">{volume}</span>
      </div>

      <div className="my-6 py-7 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center relative">
        <span className="absolute top-3.5 right-3.5 w-2.5 h-2.5 rounded-full bg-[#D7FB5D]"></span>
        <div key={s.id} className="swap"><div className="drift" style={{ "--d": "5s" }}><Bottle shade={s} size="w-44 h-72 sm:w-48 sm:h-80" /></div></div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-neutral-600">Try a shade</span>
          <Link href={`/shop/${slug}?shade=${s.id}`} className="font-semibold text-[#D6408F] hover:underline">Get this one</Link>
        </div>
        <div className="grid grid-cols-5 gap-2.5">
          {shades.map((x, idx) => (
            <button key={x.id} onClick={() => setI(idx)} title={x.name} aria-label={x.name} aria-pressed={idx === i}
              className={"h-11 rounded-xl border flex items-center justify-center transition-transform active:scale-95 " + (idx === i ? "border-[#0A0A0A] ring-2 ring-[#FF84C3]" : "border-neutral-300")}
              style={{ backgroundColor: x.color }}>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white/90 text-[#0A0A0A]">{codeOf(x, idx)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
