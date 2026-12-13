"use client";
import { useRef } from "react";
import { useScrollEffect } from "./useScrollEffect";

export default function ScrollImage({ children, className = "", style, from = 1.3, base = "", speed = 1.6 }) {
  const ref = useRef(null);
  useScrollEffect(ref, (p, el) => {
    const t = Math.min(1, p * speed);
    el.firstElementChild.style.transform = `${base} scale(${(from - (from - 1) * t).toFixed(3)})`;
  });
  return (
    <div ref={ref} className={"overflow-hidden " + className} style={style}>
      <div className="w-full h-full will-change-transform" style={{ transform: `${base} scale(${from})` }}>{children}</div>
    </div>
  );
}
