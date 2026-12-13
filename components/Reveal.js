"use client";
import { useEffect, useRef } from "react";

export default function Reveal({ children, className = "", delay = 0, as: Tag = "div" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;
    el.classList.add("rv-hide");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.classList.remove("rv-hide");
        io.disconnect();
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={"rv " + className} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>{children}</Tag>;
}
