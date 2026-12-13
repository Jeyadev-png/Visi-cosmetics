"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const NAME = "visi_cookie_ok";

export default function CookieNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let seen = document.cookie.split("; ").some((c) => c.startsWith(NAME + "="));
    try { seen = seen || localStorage.getItem(NAME) === "1"; } catch {}
    if (!seen) setShow(true);
  }, []);
  const accept = () => {
    document.cookie = `${NAME}=1; max-age=31536000; path=/; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    try { localStorage.setItem(NAME, "1"); } catch {}
    setShow(false);
  };
  if (!show) return null;
  return (
    <div role="dialog" aria-label="Cookies" className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-40 rounded-2xl border border-neutral-300 bg-white p-4 shadow-lg">
      <p className="text-xs text-neutral-700 leading-relaxed">We use cookies to keep you logged in and your bag saved. Nothing else. <Link href="/privacy#cookies" className="underline font-medium inline-block py-1.5 px-1">Details</Link></p>
      <button onClick={accept} className="mt-3 btn-primary px-6 py-2 text-xs font-medium">Got it</button>
    </div>
  );
}
