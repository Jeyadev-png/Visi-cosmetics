import { q } from "@/lib/db";
import { handle, sameOrigin, limit, ip, Fail } from "@/lib/http";
import { cancelOrder } from "@/lib/orders";
import { siteUrl } from "@/lib/site";

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("cancel:" + ip(req), 10, 10);
  const b = await req.json().catch(() => ({}));
  const token = String(b.token || "");
  if (!/^[0-9a-f-]{36}$/.test(token)) throw new Fail("Order not found", 404);
  const [o] = await q("select id from orders where token=$1", [token]);
  if (!o) throw new Fail("Order not found", 404);
  await cancelOrder(o.id, { base: siteUrl(req) });
});
