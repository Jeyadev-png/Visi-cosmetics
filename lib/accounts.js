import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { sendReset } from "./mail";
import { q } from "./db";
import { Fail } from "./http";

const DUMMY = bcrypt.hashSync("not-a-real-password", 12);

export async function registerWithPassword({ name, email, password }) {
  const hash = await bcrypt.hash(password, 12);
  try {
    const [c] = await q("insert into customers (email,name,password_hash) values ($1,$2,$3) returning id", [email.toLowerCase(), name, hash]);
    return c.id;
  } catch (e) {
    if (e.code === "23505") throw new Fail("An account with this email already exists. Log in instead.", 409);
    throw e;
  }
}

export async function checkPassword(email, password) {
  const [c] = await q("select id, password_hash from customers where lower(email)=lower($1)", [email]);
  const ok = await bcrypt.compare(password, c?.password_hash || DUMMY);
  if (!c || !c.password_hash || !ok) throw new Fail("Wrong email or password", 401);
  return c.id;
}

export async function findOrCreateByGoogle({ sub, email, name }) {
  let [c] = await q("select id from customers where google_sub=$1", [sub]);
  if (c) return c.id;
  [c] = await q("select id from customers where lower(email)=lower($1)", [email]);
  if (c) {
    await q("update customers set google_sub=$2, password_hash=null, name=case when name='' then $3 else name end where id=$1", [c.id, sub, name]);
    await q("delete from customer_sessions where customer_id=$1", [c.id]);
    return c.id;
  }
  try {
    [c] = await q("insert into customers (google_sub,email,name) values ($1,$2,$3) returning id", [sub, email.toLowerCase(), name]);
    return c.id;
  } catch (e) {
    if (e.code !== "23505") throw e;
    [c] = await q("select id from customers where google_sub=$1 or lower(email)=lower($2)", [sub, email]);
    return c.id;
  }
}

const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");

export async function requestReset(email, base) {
  const [c] = await q("select id, name, email from customers where lower(email)=lower($1)", [email]);
  if (!c) return;
  const token = crypto.randomBytes(32).toString("hex");
  await q("delete from password_resets where customer_id=$1 or expires_at < now()", [c.id]);
  await q("insert into password_resets (token_hash, customer_id, expires_at) values ($1,$2,now()+interval '1 hour')", [sha(token), c.id]);
  await sendReset(c.email, c.name, `${base}/reset?token=${token}`);
}

export async function resetPassword(token, password) {
  if (!/^[0-9a-f]{64}$/.test(token || "")) throw new Fail("This reset link is not valid. Ask for a new one.", 400);
  const hash = await bcrypt.hash(password, 12);
  const [r] = await q("delete from password_resets where token_hash=$1 and expires_at > now() returning customer_id", [sha(token)]);
  if (!r) throw new Fail("This reset link has expired or was already used. Ask for a new one.", 400);
  await q("update customers set password_hash=$2 where id=$1", [r.customer_id, hash]);
  await q("delete from customer_sessions where customer_id=$1", [r.customer_id]);
  await q("delete from password_resets where customer_id=$1", [r.customer_id]);
}
