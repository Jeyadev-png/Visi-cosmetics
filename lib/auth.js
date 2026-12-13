import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q } from "./db";
import { Fail } from "./http";

const hashId = (t) => crypto.createHash("sha256").update(t).digest("hex");
const DUMMY = bcrypt.hashSync("not-a-real-password", 12);

export async function login(email, password) {
  const [a] = await q("select * from admins where email=$1", [email.toLowerCase()]);
  const ok = await bcrypt.compare(password, a?.hash || DUMMY);
  if (!a || !ok) throw new Fail("Wrong email or password", 401);
  const token = crypto.randomBytes(32).toString("hex");
  await q("delete from sessions where expires_at < now()");
  await q("insert into sessions (id,admin_id,expires_at) values ($1,$2,now()+interval '12 hours')", [hashId(token), a.id]);
  (await cookies()).set("admin_session", token, {
    httpOnly: true, sameSite: "strict", secure: process.env.INSECURE_COOKIES !== "1", path: "/", maxAge: 43200,
  });
}

export async function admin() {
  const token = (await cookies()).get("admin_session")?.value;
  if (!token) return null;
  const [a] = await q("select a.id, a.email from sessions s join admins a on a.id=s.admin_id where s.id=$1 and s.expires_at > now()", [hashId(token)]);
  return a || null;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get("admin_session")?.value;
  if (token) await q("delete from sessions where id=$1", [hashId(token)]);
  jar.delete("admin_session");
}

export async function requirePage() {
  if (!(await admin())) redirect("/login");
}

export async function requireApi() {
  if (!(await admin())) throw new Fail("Please sign in again", 401);
}
