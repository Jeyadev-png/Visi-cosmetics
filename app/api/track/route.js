import { q } from "@/lib/db";
import { handle, sameOrigin, limit, ip, Fail } from "@/lib/http";

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("track:" + ip(req), 10, 10);
  const b = await req.json().catch(() => ({}));
  const id = Number(String(b.number || "").replace(/\D/g, "")) - 1000;
  const [o] = Number.isInteger(id) && id > 0 && id < 2e9
    ? await q("select token from orders where id=$1 and phone=$2", [id, String(b.phone || "").trim()])
    : [];
  if (!o) throw new Fail("No order matches those details", 404);
  return { token: o.token };
});
