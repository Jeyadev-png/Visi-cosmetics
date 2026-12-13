import { NextResponse } from "next/server";

export function proxy(req) {
  const host = (req.headers.get("host") || "").toLowerCase();
  const adminHost = (process.env.ADMIN_HOST || "admin.localhost:3000").toLowerCase();
  const { pathname } = req.nextUrl;
  const notFound = () => NextResponse.rewrite(new URL("/_missing", req.url), { status: 404 });

  if (host === adminHost) {
    if (pathname.startsWith("/api/admin/") || pathname.startsWith("/api/img/")) return NextResponse.next();
    if (pathname.startsWith("/api/") || pathname.startsWith("/panel")) return notFound();
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? "/panel" : "/panel" + pathname;
    const res = NextResponse.rewrite(url);
    res.headers.set("x-robots-tag", "noindex, nofollow");
    return res;
  }
  if (pathname.startsWith("/panel") || pathname.startsWith("/api/admin")) return notFound();
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/|favicon.ico|icon.svg).*)"] };
