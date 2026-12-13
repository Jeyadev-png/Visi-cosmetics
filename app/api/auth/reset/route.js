import { z } from "zod";
import { handle, sameOrigin, limit, ip } from "@/lib/http";
import { resetPassword } from "@/lib/accounts";

const schema = z.object({ token: z.string().max(100), password: z.string().min(8, "Use at least 8 characters").max(72, "Password is too long") });

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("reset-ip:" + ip(req), 20, 60);
  const { token, password } = schema.parse(await req.json().catch(() => ({})));
  await resetPassword(token, password);
});
