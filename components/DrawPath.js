"use client";
import { useRef } from "react";
import { useScrollEffect } from "./useScrollEffect";

export default function DrawPath({ d, viewBox, className = "", sticker = "/images/flower.png", size = 54 }) {
  const ref = useRef(null);
  useScrollEffect(ref, (p, el) => {
    const path = el.querySelector("path");
    const img = el.querySelector("image");
    const len = path.getTotalLength();
    const t = Math.min(1, Math.max(0, (p - 0.15) / 0.5));
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len * (1 - t);
    const pt = path.getPointAtLength(len * t);
    img.setAttribute("transform", `translate(${pt.x - size / 2} ${pt.y - size / 2}) rotate(${t * 360} ${size / 2} ${size / 2})`);
  });
  return (
    <svg ref={ref} viewBox={viewBox} className={className} fill="none" aria-hidden="true">
      <path d={d} stroke="#0A0A0A" strokeWidth="1.4" strokeLinecap="round" />
      <image href={sticker} width={size} height={size} />
    </svg>
  );
}
