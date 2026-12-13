import { z } from "zod";
import { handle, sameOrigin, limit, ip } from "@/lib/http";
import { registerWithPassword } from "@/lib/accounts";
import { startSession, safeNext } from "@/lib/customer";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.email("Enter a valid email").max(120),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long"),
  next: z.string().optional(),
});

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("register:" + ip(req), 10, 60);
  const { name, email, password, next } = schema.parse(await req.json().catch(() => ({})));
  await startSession(await registerWithPassword({ name, email, password }));
  return { next: safeNext(next) };
});
