import { handle, sameOrigin, limit, ip, Fail } from "@/lib/http";
import { login } from "@/lib/auth";

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("login:" + ip(req), 8, 15);
  const b = await req.json().catch(() => ({}));
  if (typeof b.email !== "string" || typeof b.password !== "string" || b.password.length > 200) throw new Fail("Wrong email or password", 401);
  await login(b.email.trim(), b.password);
});
