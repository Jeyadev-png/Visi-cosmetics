import { catalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";
const base = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export default async function sitemap() {
  const now = new Date();
  const products = await catalog().catch(() => []);
  const pages = ["", "/shop", "/about", "/faqs", "/contact", "/track", "/returns", "/privacy"].map((p) => ({ url: base() + p, lastModified: now }));
  return [...pages, ...products.map((p) => ({ url: `${base()}/shop/${p.slug}`, lastModified: now }))];
}
