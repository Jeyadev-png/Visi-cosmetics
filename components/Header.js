"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useShop } from "./ShopProvider";

const nav = [["/shop", "Shop"], ["/about", "About"], ["/#contact", "Contact"]];

export default function Header({ user }) {
  const path = usePathname();
  const { count, setDrawer } = useShop();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const clear = path === "/" && !scrolled && !open;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);

  const on = (href) => path.startsWith(href);
  const ink = clear ? "text-white" : "text-[#0A0A0A]";

  return (
    <header className={`sticky top-0 z-40 h-16 transition-colors duration-300 ${clear ? "bg-transparent" : "bg-white/95 backdrop-blur-sm border-b border-neutral-200"} ${ink}`}>
      <div className="max-w-[1500px] mx-auto px-4 sm:px-8 h-full grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center gap-8">
          <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="md:hidden p-2 -ml-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" d={open ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16"} /></svg>
          </button>
          <Link href="/" aria-label="Visi home" className="hidden md:block"><img src="/images/logo-big.png" alt="Visi" width="77" height="44" className="h-10 w-auto" /></Link>
        </div>

        <nav className="hidden md:flex items-center gap-9 text-[11px] font-medium tracking-[0.12em] uppercase">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} className={"nav-link " + (on(href) ? "active" : "")}>{label}</Link>
          ))}
        </nav>
        <Link href="/" aria-label="Visi home" className="md:hidden justify-self-center col-start-2"><img src="/images/logo-big.png" alt="Visi" width="77" height="44" className="h-10 w-auto" /></Link>

        <div className="flex items-center justify-end">
          <div className="flex items-center rounded-full bg-[#0A0A0A] text-white">
            <button onClick={() => setDrawer(true)} aria-label="Open bag" className="flex items-center gap-2 pl-4 pr-3 py-2.5 hover:text-[#D7FB5D] transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><path strokeLinejoin="round" d="M5 8h14l-1 12H6L5 8zM9 8a3 3 0 016 0" /></svg>
              <span className="text-[11px] font-semibold bg-[#D7FB5D] text-[#0A0A0A] rounded-full px-1.5 min-w-5 text-center leading-5">{count}</span>
            </button>
            <span className="w-px h-4 bg-white/25"></span>
            <Link href={user ? "/account" : "/login"} aria-label={user ? "Account" : "Log in"} className="pl-3 pr-4 py-2.5 hover:text-[#D7FB5D] transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path strokeLinecap="round" d="M4.5 19.5c0-3.8 3.4-6.5 7.5-6.5s7.5 2.7 7.5 6.5" /></svg>
            </Link>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden absolute top-16 inset-x-0 bg-white text-[#0A0A0A] border-b border-neutral-200 px-6 py-6 space-y-1">
          {[["/", "Home"], ...nav].map(([href, label]) => (
            <Link key={href} href={href} className="block py-3 font-display text-3xl font-medium border-b border-neutral-100">{label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}
