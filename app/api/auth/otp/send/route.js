import { z } from "zod";
import { handle, sameOrigin, ip } from "@/lib/http";
import { sendOtp } from "@/lib/otp";

const schema = z.object({ phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10 digit mobile number") });

export const POST = handle(async (req) => {
  sameOrigin(req);
  const { phone } = schema.parse(await req.json().catch(() => ({})));
  await sendOtp(phone, ip(req));
});
