import { NextResponse } from "next/server";
import { q } from "./db";

export class Fail extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export const handle = (fn) => async (req, ctx) => {
  try {
    return NextResponse.json((await fn(req, ctx)) ?? { ok: true });
  } catch (e) {
    if (e instanceof Fail) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e.name === "ZodError") return NextResponse.json({ error: e.issues[0].message }, { status: 400 });
    if (e.code === "23505") return NextResponse.json({ error: "That already exists" }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
};

export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  const hosts = [req.headers.get("host"), req.headers.get("x-forwarded-host")].filter(Boolean).map((h) => h.split(",")[0].trim());
  let ok = false;
  try { ok = !!origin && hosts.includes(new URL(origin).host); } catch {}
  if (!ok) throw new Fail("Blocked request", 403);
}

export const ip = (req) => req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop().trim() || "local";

export async function limit(key, max, minutes) {
  const [row] = await q(
    `insert into rate_limits as r (key,count,reset_at) values ($1,1,now()+make_interval(mins=>$2))
     on conflict (key) do update set
       count = case when r.reset_at < now() then 1 else r.count+1 end,
       reset_at = case when r.reset_at < now() then excluded.reset_at else r.reset_at end
     returning count`,
    [key, minutes]
  );
  if (Math.random() < 0.02) {
    q("delete from rate_limits where reset_at < now()").catch(() => {});
    q("delete from customer_sessions where expires_at < now()").catch(() => {});
  }
  if (row.count > max) throw new Fail("Too many attempts. Please wait a while.", 429);
}
