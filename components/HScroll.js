"use client";
import { useRef } from "react";

export default function HScroll({ children, label }) {
  const ref = useRef(null);
  const by = (dir) => ref.current.scrollBy({ left: dir * Math.max(280, ref.current.clientWidth * 0.8), behavior: "smooth" });
  const btn = "w-11 h-11 rounded-full border border-neutral-300 flex items-center justify-center hover:bg-[#D7FB5D] hover:border-[#0A0A0A] transition-colors";
  return (
    <div>
      <div className="flex justify-end gap-2 pb-5">
        <button aria-label="Previous" onClick={() => by(-1)} className={btn}>←</button>
        <button aria-label="Next" onClick={() => by(1)} className={btn}>→</button>
      </div>
      <div ref={ref} aria-label={label} data-lenis-prevent className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </div>
  );
}
