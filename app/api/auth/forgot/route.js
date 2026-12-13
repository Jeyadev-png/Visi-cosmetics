import { z } from "zod";
import { handle, sameOrigin, limit, ip } from "@/lib/http";
import { requestReset } from "@/lib/accounts";
import { mailEnabled } from "@/lib/mail";
import { siteUrl } from "@/lib/site";

const schema = z.object({ email: z.email("Enter a valid email").max(120) });

export const POST = handle(async (req) => {
  sameOrigin(req);
  const { email } = schema.parse(await req.json().catch(() => ({})));
  await limit("forgot-ip:" + ip(req), 10, 60);
  await limit("forgot-email:" + email.toLowerCase(), 3, 60);
  if (!mailEnabled()) return { mail: false };
  await requestReset(email, siteUrl(req));
  return { mail: true };
});
