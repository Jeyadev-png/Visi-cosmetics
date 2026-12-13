import { z } from "zod";
import { tx } from "@/lib/db";
import { handle, sameOrigin, Fail } from "@/lib/http";
import { requireApi } from "@/lib/auth";

const schema = z.object({
  id: z.coerce.number().int().optional(),
  productId: z.coerce.number().int(),
  name: z.string().trim().min(2, "Flavour name is too short").max(60),
  code: z.string().trim().max(6).default(""),
  sku: z.string().trim().max(60).default(""),
  finish: z.string().trim().max(80).default(""),
  blurb: z.string().trim().max(400).default(""),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a colour"),
  price: z.coerce.number().min(1, "Price must be at least 1 rupee").max(100000),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").max(1000000),
  oldStock: z.coerce.number().int().optional(),
  active: z.boolean(),
});

function sniff(buf) {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (buf.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

export const POST = handle(async (req) => {
  sameOrigin(req);
  await requireApi();
  if (Number(req.headers.get("content-length")) > 2_500_000) throw new Fail("Image must be under 2 MB");
  const form = await req.formData();
  const v = schema.parse({ ...JSON.parse(form.get("data")) });
  const file = form.get("image");
  await tx(async (run) => {
    let imageId = null;
    if (file && typeof file !== "string" && file.size) {
      if (file.size > 2_000_000) throw new Fail("Image must be under 2 MB");
      const buf = Buffer.from(await file.arrayBuffer());
      const mime = sniff(buf);
      if (!mime) throw new Fail("Use a JPG, PNG or WebP image");
      imageId = (await run("insert into images (mime,data) values ($1,$2) returning id", [mime, buf]))[0].id;
    }
    const price = Math.round(v.price * 100);
    if (v.id) {
      await run(
        `update variants set name=$2, tint=case when color is distinct from $3 then null else tint end, sheen=case when color is distinct from $3 then null else sheen end,
         color=$3, price=$4, stock=greatest(0, stock + $5), active=$6, image_id=coalesce($7,image_id), code=$8, sku=$9, finish=$10, blurb=$11 where id=$1`,
        [v.id, v.name, v.color, price, v.stock - (v.oldStock ?? v.stock), v.active, imageId, v.code, v.sku, v.finish, v.blurb]
      );
    } else {
      await run("insert into variants (product_id,name,color,price,stock,active,image_id,code,sku,finish,blurb) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)", [v.productId, v.name, v.color, price, v.stock, v.active, imageId, v.code, v.sku, v.finish, v.blurb]);
    }
  });
});
