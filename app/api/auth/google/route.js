import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/site";
import { googleEnabled } from "@/lib/settings";
import { safeNext } from "@/lib/customer";

export async function GET(req) {
  const base = siteUrl(req);
  if (!googleEnabled()) return NextResponse.redirect(`${base}/login?error=google`);
  const state = crypto.randomBytes(24).toString("hex");
  const verifier = crypto.randomBytes(48).toString("base64url");
  const next = safeNext(new URL(req.url).searchParams.get("next"));
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${base}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: crypto.createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url);
  const opts = { httpOnly: true, sameSite: "lax", secure: process.env.INSECURE_COOKIES !== "1", path: "/api/auth/google", maxAge: 600 };
  res.cookies.set("g_state", state, opts);
  res.cookies.set("g_verifier", verifier, opts);
  res.cookies.set("g_next", next, opts);
  return res;
}
