import { z } from "zod";
import { q } from "@/lib/db";
import { handle, sameOrigin, limit, ip } from "@/lib/http";

const schema = z.object({ email: z.email("Enter a valid email").max(120) });

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("subscribe:" + ip(req), 10, 60);
  const { email } = schema.parse(await req.json().catch(() => ({})));
  await q("insert into subscribers (email) values ($1) on conflict do nothing", [email.toLowerCase()]);
});
