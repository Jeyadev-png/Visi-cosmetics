import { z } from "zod";
import { handle, sameOrigin, ip } from "@/lib/http";
import { checkOtp } from "@/lib/otp";
import { findOrCreateByPhone, startSession, safeNext } from "@/lib/customer";

const schema = z.object({
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10 digit mobile number"),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6 digit code"),
  next: z.string().optional(),
});

export const POST = handle(async (req) => {
  sameOrigin(req);
  const { phone, code, next } = schema.parse(await req.json().catch(() => ({})));
  await checkOtp(phone, code, ip(req));
  await startSession(await findOrCreateByPhone(phone));
  return { next: safeNext(next) };
});
