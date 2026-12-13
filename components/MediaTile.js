"use client";
import { useEffect, useRef } from "react";

export default function MediaTile({ item, className = "", tone = "#F4FDD2", alt = "", fit = "object-cover" }) {
  const ref = useRef(null);
  const video = item?.type === "video";

  useEffect(() => {
    const el = ref.current;
    if (!video || !el) return;
    const io = new IntersectionObserver(([e]) => { e.isIntersecting ? el.play().catch(() => {}) : el.pause(); }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [video]);

  if (!item)
    return (
      <div className={"relative overflow-hidden flex items-center justify-center " + className} style={{ backgroundColor: tone }}>
        <img src="/images/flower.png" alt="" width="98" className="w-1/5 min-w-8 max-w-20 h-auto opacity-60 spin-slow" />
      </div>
    );
  if (video) return <video ref={ref} src={item.src} muted loop playsInline preload="metadata" className={`${fit} ${className}`} />;
  return <img src={item.src} alt={alt} loading="lazy" className={`${fit} ${className}`} />;
}
