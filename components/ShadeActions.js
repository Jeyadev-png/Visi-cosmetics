"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useShop } from "./ShopProvider";

export default function ShadeActions({ id, slug, soldOut }) {
  const { add } = useShop();
  const router = useRouter();
  return (
    <div className="pt-5 mt-5 border-t border-neutral-100 flex flex-col gap-2">
      <div className="flex gap-2">
        <button disabled={soldOut} onClick={() => add(id, 1, true) && router.push("/checkout")} className="flex-1 btn-turquoise py-2.5 text-xs font-semibold">Buy</button>
        <button disabled={soldOut} onClick={() => add(id, 1)} className="flex-1 btn-primary py-2.5 text-xs font-medium">Add</button>
      </div>
      <Link href={`/shop/${slug}?shade=${id}`} className="w-full btn-outline py-2 text-xs font-medium">Details</Link>
    </div>
  );
}
