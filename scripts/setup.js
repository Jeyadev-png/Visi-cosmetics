import fs from "node:fs";
import pg from "pg";
import { PRODUCT, SHADES } from "./shades.js";

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(fs.readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));

const { rowCount } = await db.query("select 1 from products limit 1");
if (!rowCount) {
  const p = await db.query("insert into products (slug,name,tagline,description) values ($1,$2,$3,$4) returning id", [PRODUCT.slug, PRODUCT.name, PRODUCT.tagline, PRODUCT.description]);
  for (const s of SHADES)
    await db.query(
      "insert into variants (product_id,name,code,sku,finish,blurb,color,tint,sheen,price,stock) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",
      [p.rows[0].id, s.name, s.code, s.sku, s.finish, s.blurb, s.color, s.tint, s.sheen, PRODUCT.price, 100]
    );
} else {
  const [prod] = (await db.query("select id, name from products where slug=$1", [PRODUCT.slug])).rows;
  if (prod && prod.name === "Visi Lip Gloss") {
    await db.query("update products set name=$2, tagline=$3, description=$4 where id=$1", [prod.id, PRODUCT.name, PRODUCT.tagline, PRODUCT.description]);
    for (const s of SHADES)
      await db.query(
        "update variants set name=$3, code=$4, sku=$5, finish=$6, blurb=$7, color=$8, tint=$9, sheen=$10, price=$11 where product_id=$1 and name=$2",
        [prod.id, s.old, s.name, s.code, s.sku, s.finish, s.blurb, s.color, s.tint, s.sheen, PRODUCT.price]
      );
    console.log("Starter flavours updated to the VISI shades");
  }
}
await db.end();
console.log("Database ready");
