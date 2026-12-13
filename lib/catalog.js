import { cache } from "react";
import { q } from "./db";
import { expireStale } from "./orders";

let lastSweep = 0;

export const catalog = cache(async () => {
  if (Date.now() - lastSweep > 60000) {
    lastSweep = Date.now();
    await expireStale().catch(() => {});
  }
  const rows = await q(
    `select p.id pid, p.slug, p.name, p.tagline, p.description,
            v.id, v.name flavour, v.code, v.sku, v.finish, v.blurb, v.color, v.tint, v.sheen, v.price, v.stock, v.image_id
     from products p join variants v on v.product_id=p.id
     where p.active and v.active order by p.id, v.id`
  );
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.pid)) map.set(r.pid, { id: r.pid, slug: r.slug, name: r.name, tagline: r.tagline, description: r.description, variants: [] });
    map.get(r.pid).variants.push({
      id: r.id, name: r.flavour, code: r.code, sku: r.sku, finish: r.finish, blurb: r.blurb,
      color: r.color, tint: r.tint, sheen: r.sheen, price: r.price, stock: r.stock, image: r.image_id,
    });
  }
  return [...map.values()];
});

export const unitPrice = (products) => products[0]?.variants[0]?.price ?? 0;
