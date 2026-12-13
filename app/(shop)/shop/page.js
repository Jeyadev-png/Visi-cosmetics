import { redirect } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { media } from "@/lib/media";
import ShopBrowser from "@/components/ShopBrowser";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shop" };

export default async function Shop({ searchParams }) {
  const sp = await searchParams;
  const products = await catalog();
  const id = Number(sp.shade);
  if (id) {
    const p = products.find((x) => x.variants.some((v) => v.id === id));
    if (p) redirect(`/shop/${p.slug}?shade=${id}`);
  }
  if (!products.length) return <div className="max-w-7xl mx-auto px-4 py-24 text-center"><h1 className="font-display text-4xl font-semibold">Back soon</h1></div>;
  const m = media();
  return <ShopBrowser products={products} banner={m.pick(1) || { type: "image", src: m.heroImage }} />;
}
