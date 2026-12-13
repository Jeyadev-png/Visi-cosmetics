"use client";
import { useRef } from "react";
import { useScrollEffect } from "./useScrollEffect";

const SPOTS = [
  ["left-[2%] top-[6%] w-[22vw] max-w-[260px] h-[34vw] max-h-[420px]", 0.9, -20],
  ["right-[4%] top-[2%] w-[18vw] max-w-[220px] h-[26vw] max-h-[330px]", -0.7, 25],
  ["left-[30%] bottom-[2%] w-[20vw] max-w-[240px] h-[24vw] max-h-[300px]", 0.5, 10],
  ["right-[12%] bottom-[8%] w-[16vw] max-w-[200px] h-[30vw] max-h-[360px]", -1, -30],
  ["left-[52%] top-[26%] w-[10vw] max-w-[120px] h-[14vw] max-h-[170px]", 1.3, 40],
];

export default function Smears({ colors }) {
  const ref = useRef(null);
  useScrollEffect(ref, (p, el) => {
    el.querySelectorAll("[data-s]").forEach((n) => {
      const s = Number(n.dataset.s);
      const r = Number(n.dataset.r);
      n.style.transform = `translate3d(0, ${((0.5 - p) * s * 260).toFixed(1)}px, 0) rotate(${(r + (p - 0.5) * s * 90).toFixed(1)}deg)`;
    });
  });
  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {SPOTS.map(([pos, s, r], i) => (
        <div key={i} data-s={s} data-r={r} className={`smear absolute ${pos} will-change-transform`} style={{ backgroundColor: colors[i % colors.length], transform: `rotate(${r}deg)` }}>
          <div className="absolute left-[18%] top-[12%] w-[9%] h-[64%] rounded-full bg-white/55"></div>
        </div>
      ))}
    </div>
  );
}
