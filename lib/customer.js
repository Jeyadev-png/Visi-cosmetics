import crypto from "node:crypto";
import { cookies } from "next/headers";
import { q } from "./db";
import { Fail } from "./http";

const secure = () => process.env.INSECURE_COOKIES !== "1";
const NAME = () => (secure() ? "__Host-visi_session" : "visi_session");
const hashId = (t) => crypto.createHash("sha256").update(t).digest("hex");
const DAYS = 30;

export const safeNext = (n, fallback = "/account") => (typeof n === "string" && /^\/(?!\/)[^\\\r\n]*$/.test(n) ? n : fallback);

export async function startSession(customerId) {
  const jar = await cookies();
  const old = jar.get(NAME())?.value;
  if (old) await q("delete from customer_sessions where id=$1", [hashId(old)]);
  const token = crypto.randomBytes(32).toString("hex");
  await q("delete from customer_sessions where expires_at < now()");
  await q("insert into customer_sessions (id,customer_id,expires_at) values ($1,$2,now()+make_interval(days=>$3))", [hashId(token), customerId, DAYS]);
  jar.set(NAME(), token, { httpOnly: true, sameSite: "lax", secure: secure(), path: "/", maxAge: DAYS * 86400 });
}

export async function customer() {
  const token = (await cookies()).get(NAME())?.value;
  if (!token) return null;
  const [c] = await q(
    `select c.id, c.phone, c.email, c.name from customer_sessions s join customers c on c.id=s.customer_id
     where s.id=$1 and s.expires_at > now()`,
    [hashId(token)]
  );
  return c || null;
}

export async function requireCustomer() {
  const c = await customer();
  if (!c) throw new Fail("Please log in to place your order", 401);
  return c;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(NAME())?.value;
  if (token) await q("delete from customer_sessions where id=$1", [hashId(token)]);
  jar.delete(NAME());
}
