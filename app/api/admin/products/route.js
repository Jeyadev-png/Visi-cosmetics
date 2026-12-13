import { z } from "zod";
import { q } from "@/lib/db";
import { handle, sameOrigin, Fail } from "@/lib/http";
import { requireApi } from "@/lib/auth";

const schema = z.object({
  id: z.coerce.number().int().optional(),
  name: z.string().trim().min(2, "Name is too short").max(80),
  tagline: z.string().trim().max(160),
  description: z.string().trim().max(2000),
  active: z.boolean(),
});

export const POST = handle(async (req) => {
  sameOrigin(req);
  await requireApi();
  const p = schema.parse(await req.json());
  if (p.id) {
    await q("update products set name=$2, tagline=$3, description=$4, active=$5 where id=$1", [p.id, p.name, p.tagline, p.description, p.active]);
    return;
  }
  const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) throw new Fail("Use letters or numbers in the name");
  await q("insert into products (slug,name,tagline,description,active) values ($1,$2,$3,$4,$5)", [slug, p.name, p.tagline, p.description, p.active]);
});
