"use client";
import { useShop } from "./ShopProvider";

export default function QuickAdd({ id, soldOut }) {
  const { add } = useShop();
  return (
    <button disabled={soldOut} onClick={(e) => { e.preventDefault(); e.stopPropagation(); add(id, 1); }} aria-label="Add to bag"
      className="w-9 h-9 rounded-full bg-[#0A0A0A] text-white text-lg leading-none flex items-center justify-center hover:bg-[#D7FB5D] hover:text-[#0A0A0A] transition-colors disabled:opacity-30 disabled:pointer-events-none">+</button>
  );
}
