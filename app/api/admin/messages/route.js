import { q } from "@/lib/db";
import { handle, sameOrigin } from "@/lib/http";
import { requireApi } from "@/lib/auth";

export const POST = handle(async (req) => {
  sameOrigin(req);
  await requireApi();
  const { id, handled } = await req.json();
  await q("update messages set handled=$2 where id=$1", [Number(id), Boolean(handled)]);
});
