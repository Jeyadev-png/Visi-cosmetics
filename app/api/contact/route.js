import { z } from "zod";
import { q } from "@/lib/db";
import { handle, sameOrigin, limit, ip } from "@/lib/http";
import { sendAlert } from "@/lib/mail";
import { TOPICS } from "@/lib/content";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.email("Enter a valid email").max(120),
  topic: z.enum(TOPICS),
  message: z.string().trim().min(5, "Please write a message").max(2000, "Message is too long"),
});

export const POST = handle(async (req) => {
  sameOrigin(req);
  await limit("contact:" + ip(req), 30, 60);
  const d = schema.parse(await req.json().catch(() => ({})));
  await q("insert into messages (name,email,topic,message) values ($1,$2,$3,$4)", [d.name, d.email, d.topic, d.message]);
  await sendAlert(`New message: ${d.topic}`, `${d.name} <${d.email}>\n\n${d.message}`).catch(() => {});
});
