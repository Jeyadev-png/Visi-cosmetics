import Link from "next/link";
import { rupees } from "@/lib/money";
import { CARD_TONES } from "@/lib/shade";
import Bottle from "./Bottle";
import QuickAdd from "./QuickAdd";

export default function ShadeCard({ shade: s, slug, i = 0, className = "" }) {
  return (
    <div className={"relative aspect-[3/4.1] rounded-xl p-4 flex flex-col justify-between pop " + className} style={{ backgroundColor: CARD_TONES[i % CARD_TONES.length] }}>
      <Link href={`/shop/${slug}?shade=${s.id}`} aria-label={s.name} className="absolute inset-0 z-0 rounded-xl"></Link>
      <span className="relative self-start text-[10px] uppercase tracking-[0.12em] bg-white/80 rounded-full px-3 py-1 pointer-events-none">{s.stock < 1 ? "Sold out" : s.stock <= 5 ? `${s.stock} left` : s.finish}</span>
      <div className="relative pointer-events-none"><Bottle shade={s} size="w-24 h-44 sm:w-28 sm:h-52" /></div>
      <div className="relative flex items-end justify-between gap-2">
        <div className="pointer-events-none">
          <div className="text-[11px] uppercase tracking-[0.1em]">{s.name}</div>
          <div className="text-xs text-neutral-600">{rupees(s.price)}</div>
        </div>
        <QuickAdd id={s.id} soldOut={s.stock < 1} />
      </div>
    </div>
  );
}
