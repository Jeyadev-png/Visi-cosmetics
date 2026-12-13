"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

export default function Hero({ video, image }) {
  const wrap = useRef(null);
  const text = useRef(null);
  const bg = useRef(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const t = Math.min(1, y / vh);
      if (text.current) {
        text.current.style.opacity = String(Math.max(0, 1 - t * 1.6));
        text.current.style.transform = `translate3d(0, ${y * 0.25}px, 0)`;
      }
      if (bg.current) bg.current.style.transform = `scale(${1 + t * 0.12})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={wrap} className="sticky top-0 h-[100svh] -mt-16 overflow-hidden bg-[#0A0A0A] text-white">
      <div ref={bg} className="absolute inset-0 will-change-transform">
        {video ? (
          <video src={video} poster={image} autoPlay muted loop playsInline preload="auto" className="w-full h-full object-cover" />
        ) : (
          <img src={image} alt="" className="kb w-full h-full object-cover object-[70%_40%]" />
        )}
      </div>
      <div className="absolute inset-0 bg-black/35"></div>

      <div ref={text} className="relative h-full flex flex-col items-center justify-center text-center px-4 will-change-transform">
        <h1 className="font-display font-medium leading-[0.95] tracking-tight text-[clamp(2.8rem,9vw,7rem)]">
          <span className="serif rise block" style={{ "--delay": "0.1s" }}>Shiny lips,</span>
          <span className="rise block" style={{ "--delay": "0.25s" }}>zero <span className="serif">sticky.</span></span>
        </h1>
        <p className="rise mt-6 max-w-sm text-sm text-white/85" style={{ "--delay": "0.5s" }}>Five shades. Free shipping. Cash on delivery.</p>
      </div>

      <div className="absolute left-0 right-0 bottom-14 px-4 rise" style={{ "--delay": "0.7s" }}>
        <Link href="/shop" className="cta-bar max-w-xl mx-auto"><span className="flex-1 text-center underline underline-offset-4">Shop all shades</span><span className="go">→</span></Link>
      </div>
    </section>
  );
}
