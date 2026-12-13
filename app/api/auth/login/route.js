import { z } from "zod";
import { handle, sameOrigin, limit, ip } from "@/lib/http";
import { checkPassword } from "@/lib/accounts";
import { startSession, safeNext } from "@/lib/customer";

const schema = z.object({
  email: z.email("Enter a valid email").max(120),
  password: z.string().min(1, "Enter your password").max(72),
  next: z.string().optional(),
});

export const POST = handle(async (req) => {
  sameOrigin(req);
  const { email, password, next } = schema.parse(await req.json().catch(() => ({})));
  await limit("login-ip:" + ip(req), 30, 10);
  await limit("login-email:" + email.toLowerCase(), 10, 15);
  await startSession(await checkPassword(email, password));
  return { next: safeNext(next) };
});
