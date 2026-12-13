import { q } from "@/lib/db";

export async function GET(_req, { params }) {
  const id = Number((await params).id);
  const [img] = Number.isInteger(id) && id > 0 && id < 2e9 ? await q("select mime,data from images where id=$1", [id]) : [];
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(img.data, { headers: { "content-type": img.mime, "cache-control": "public, max-age=31536000, immutable" } });
}
