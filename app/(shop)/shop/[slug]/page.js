import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import ShopDetail from "@/components/ShopDetail";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = (await catalog()).find((x) => x.slug === slug);
  return { title: p ? p.name : "Shop" };
}

export default async function Item({ params, searchParams }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const product = (await catalog()).find((x) => x.slug === slug);
  if (!product) notFound();
  return <ShopDetail key={sp.shade || "0"} product={product} initialId={Number(sp.shade) || 0} />;
}
