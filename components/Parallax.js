"use client";
import { useEffect, useRef } from "react";

export default function Parallax({ speed = 0.1, className = "", style, decor = true, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const host = el.parentElement;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = host.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - window.innerHeight / 2) * speed).toFixed(1)}px, 0)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [speed]);
  return <div ref={ref} className={className} style={style} aria-hidden={decor ? "true" : undefined}>{children}</div>;
}
