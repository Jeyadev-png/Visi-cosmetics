"use client";
import { useRef } from "react";
import { useScrollEffect } from "./useScrollEffect";

export default function ScrollWords({ text, className = "", from = 0.18, to = 0.5, as: Tag = "h2" }) {
  const ref = useRef(null);
  let serif = false;
  const words = text.split(" ").map((w) => {
    if (w.startsWith("*")) serif = true;
    const out = { w: w.replace(/\*/g, ""), serif };
    if (w.endsWith("*")) serif = false;
    return out;
  });

  useScrollEffect(ref, (p, el) => {
    const spans = el.querySelectorAll("[data-w]");
    const n = spans.length;
    spans.forEach((s, i) => {
      const k = (p - from) / (to - from) * (n + 2) - i;
      s.style.opacity = Math.min(1, Math.max(0.12, k / 2 + 0.12)).toFixed(2);
    });
  });

  return (
    <Tag ref={ref} className={className}>
      {words.map((x, i) => (
        <span key={i} data-w className={"inline-block mr-[0.28em] " + (x.serif ? "serif" : "")} style={{ opacity: 0.12 }}>{x.w}</span>
      ))}
    </Tag>
  );
}
