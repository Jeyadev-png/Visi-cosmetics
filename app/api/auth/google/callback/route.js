import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/site";
import { googleEnabled } from "@/lib/settings";
import { startSession, safeNext } from "@/lib/customer";
import { findOrCreateByGoogle } from "@/lib/accounts";
import { limit, ip } from "@/lib/http";

const same = (a, b) => {
  const x = Buffer.from(a || "");
  const y = Buffer.from(b || "");
  return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y);
};

export async function GET(req) {
  const base = siteUrl(req);
  const fail = () => {
    const res = NextResponse.redirect(`${base}/login?error=google`);
    for (const n of ["g_state", "g_verifier", "g_next"]) res.cookies.delete({ name: n, path: "/api/auth/google" });
    return res;
  };
  try {
    if (!googleEnabled()) return fail();
    await limit("google:" + ip(req), 30, 10);
    const params = new URL(req.url).searchParams;
    const code = params.get("code");
    if (!code || !same(params.get("state"), req.cookies.get("g_state")?.value)) return fail();
    const verifier = req.cookies.get("g_verifier")?.value;
    if (!verifier) return fail();

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${base}/api/auth/google/callback`,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!tokenRes.ok) return fail();
    const { id_token } = await tokenRes.json();
    const claims = JSON.parse(Buffer.from(String(id_token).split(".")[1], "base64url").toString());
    const issuerOk = claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
    if (!issuerOk || claims.aud !== process.env.GOOGLE_CLIENT_ID || claims.exp * 1000 < Date.now() || !claims.email_verified || !claims.sub || !claims.email) return fail();

    const id = await findOrCreateByGoogle({ sub: claims.sub, email: claims.email, name: String(claims.name || "").slice(0, 80) });
    await startSession(id);
    const res = NextResponse.redirect(`${base}${safeNext(req.cookies.get("g_next")?.value)}`);
    for (const n of ["g_state", "g_verifier", "g_next"]) res.cookies.delete({ name: n, path: "/api/auth/google" });
    return res;
  } catch (e) {
    console.error("google login:", e.message);
    return fail();
  }
}
