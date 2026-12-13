import Link from "next/link";
import { SITE } from "@/lib/content";
import { media } from "@/lib/media";
import MediaTile from "./MediaTile";
import SubscribeForm from "./SubscribeForm";

export default function Footer() {
  const m = media();
  const link = "hover:text-[#D6408F] transition-colors inline-block py-1.5";
  return (
    <footer className="bg-white mt-auto relative">
      <div className="relative">
        <MediaTile item={m.pick(5)} tone="#D7FB5D" className="w-full h-[260px] sm:h-[360px]" />
        <div className="hidden md:block absolute right-8 lg:right-16 top-10 w-[360px] rounded-sm bg-[#1A1A1A] text-white p-8 space-y-6 z-10">
          <div className="text-center space-y-2">
            <h3 className="font-display text-3xl font-medium leading-none uppercase">Hear more<br />from us</h3>
            <p className="text-xs text-white/60">New shades and offers. No spam.</p>
          </div>
          <SubscribeForm />
        </div>
      </div>

      <div className="md:hidden bg-[#1A1A1A] text-white p-8 space-y-6">
        <h3 className="font-display text-3xl font-medium leading-none uppercase text-center">Hear more<br />from us</h3>
        <SubscribeForm />
      </div>

      <div className="max-w-[1500px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-2 md:grid-cols-12 gap-10 text-sm">
        <div className="col-span-2 md:col-span-6 grid grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-400">Explore</div>
            <ul className="space-y-2">
              <li><Link href="/shop" className={link}>Shop</Link></li>
              <li><Link href="/about" className={link}>About</Link></li>
              <li><Link href="/track" className={link}>Track order</Link></li>
              <li><Link href="/faqs" className={link}>FAQs</Link></li>
            </ul>
          </div>
          <div className="space-y-3">
            <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-400">Follow us</div>
            <ul className="space-y-2">
              <li><a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener noreferrer" className={link}>Instagram</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <div className="text-[11px] uppercase tracking-[0.12em] text-neutral-400">Contact</div>
            <ul className="space-y-2">
              <li><a href={`mailto:${SITE.email}`} className={link + " break-all"}>{SITE.email}</a></li>
              <li><a href={`tel:${SITE.phoneLink}`} className={link}>{SITE.phone}</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-4 sm:px-8 pb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2">
          <img src="/images/logo-big.png" alt="Visi" width="154" height="88" className="w-28 h-auto" />
          <p className="text-xs text-neutral-500">Lip gloss from Hyderabad.</p>
          <p className="text-xs text-neutral-400">© {new Date().getFullYear()} Visi Cosmetics</p>
        </div>
        <div className="flex gap-5 text-xs text-neutral-500 underline">
          <Link href="/returns" className="inline-block py-2">Returns</Link>
          <Link href="/privacy" className="inline-block py-2">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
