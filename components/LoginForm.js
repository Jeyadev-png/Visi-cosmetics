"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SITE } from "@/lib/content";

function Forgot() {
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault();
    setBusy(true);
    setState("");
    const email = new FormData(e.target).get("email");
    try {
      const res = await fetch("/api/auth/forgot", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Please try again.");
      setState(data.mail === false ? "mail-off" : "sent");
    } catch (err) {
      setState("err:" + err.message);
    }
    setBusy(false);
  }
  if (state === "sent") return <p className="rounded-xl bg-[#1A1A1A] border border-neutral-700 p-3 text-xs text-neutral-300">If that email has an account, a reset link is on its way. Check spam too. The link works for 1 hour.</p>;
  if (state === "mail-off") return <p className="rounded-xl bg-[#1A1A1A] border border-neutral-700 p-3 text-xs text-neutral-300">Email is not set up yet. Write to <a href={`mailto:${SITE.email}?subject=Password%20reset`} className="text-[#D7FB5D] underline">{SITE.email}</a> from your account email and we will reset it.</p>;
  return (
    <form onSubmit={go} className="space-y-2">
      <input name="email" type="email" required maxLength={120} placeholder="Your account email" aria-label="Account email" className={field} />
      <button disabled={busy} className="w-full rounded-xl border border-[#D7FB5D] text-[#D7FB5D] py-3 text-sm font-semibold hover:bg-[#D7FB5D] hover:text-[#0A0A0A] transition-colors disabled:opacity-60">{busy ? "Sending..." : "Email me a reset link"}</button>
      {state.startsWith("err:") && <p className="text-xs text-white" role="alert">{state.slice(4)}</p>}
    </form>
  );
}

const field = "w-full rounded-xl border border-neutral-700 bg-[#1A1A1A] px-4 py-3.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#D7FB5D]";

export default function LoginForm({ next, google, failed }) {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [error, setError] = useState(failed ? "Google login did not work. Try again or use your email." : "");
  const login = mode === "login";

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(e.target));
    try {
      const res = await fetch(login ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      router.replace(data.next);
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const swap = (m) => { setMode(m); setError(""); setForgot(false); };

  return (
    <div className="space-y-5">
      {error && <p className="rounded-xl border border-[#FF84C3] bg-[#1A1A1A] p-3 text-sm text-white" role="alert">{error}</p>}

      <form key={mode} onSubmit={submit} className="space-y-4">
        {!login && <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Full name" aria-label="Full name" className={field} />}
        <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="Email" aria-label="Email" className={field} />
        <input name="password" type="password" required minLength={login ? 1 : 8} maxLength={72} autoComplete={login ? "current-password" : "new-password"} placeholder={login ? "Password" : "Password (8+ characters)"} aria-label="Password" className={field} />
        <button disabled={busy} className="w-full rounded-xl bg-[#D7FB5D] text-[#0A0A0A] py-3.5 text-sm font-semibold hover:bg-[#FF84C3] transition-colors disabled:opacity-60">
          {busy ? "Please wait..." : login ? "Sign In" : "Create Account"}
        </button>
      </form>

      <p className="text-center text-xs text-neutral-400">
        By continuing, you agree to our <Link href="/returns" className="text-[#D7FB5D] hover:underline">Returns Policy</Link> &amp; <Link href="/privacy" className="text-[#D7FB5D] hover:underline">Privacy Policy</Link>.
      </p>

      <div className="flex items-center justify-between text-sm">
        {login ? (
          <>
            <button type="button" onClick={() => setForgot(!forgot)} className="text-white hover:text-[#D7FB5D]">Forgot Password?</button>
            <button type="button" onClick={() => swap("register")} className="text-white hover:text-[#D7FB5D]">Sign Up</button>
          </>
        ) : (
          <>
            <span className="text-neutral-400">Already have an account?</span>
            <button type="button" onClick={() => swap("login")} className="text-white hover:text-[#D7FB5D]">Sign In</button>
          </>
        )}
      </div>

      {forgot && login && <Forgot />}

      {google && (
        <div className="pt-2 space-y-4 text-center">
          <p className="text-xs text-neutral-400">or you can sign in with</p>
          <div className="flex justify-center">
            <a href={`/api/auth/google?next=${encodeURIComponent(next)}`} aria-label="Continue with Google" title="Google" className="w-11 h-11 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-transform" style={{ display: "flex" }}>
              <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
                <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.1z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
              </svg>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
