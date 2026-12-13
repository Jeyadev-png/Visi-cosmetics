"use client";
import Link from "next/link";
import { useState } from "react";

const field = "w-full rounded-xl border border-neutral-700 bg-[#1A1A1A] px-4 py-3.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#D7FB5D]";

export default function ResetForm({ token }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (f.password !== f.again) return setError("The two passwords do not match.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/reset", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, password: f.password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }
  if (done)
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-white">Password changed. Sign in with the new one.</p>
        <Link href="/login" className="inline-block rounded-xl bg-[#D7FB5D] text-[#0A0A0A] px-8 py-3 text-sm font-semibold">Sign In</Link>
      </div>
    );
  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <p className="rounded-xl border border-[#FF84C3] bg-[#1A1A1A] p-3 text-sm text-white" role="alert">{error}</p>}
      <input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" placeholder="New password (8+ characters)" aria-label="New password" className={field} />
      <input name="again" type="password" required minLength={8} maxLength={72} autoComplete="new-password" placeholder="Repeat new password" aria-label="Repeat new password" className={field} />
      <button disabled={busy} className="w-full rounded-xl bg-[#D7FB5D] text-[#0A0A0A] py-3.5 text-sm font-semibold hover:bg-[#FF84C3] transition-colors disabled:opacity-60">{busy ? "Please wait..." : "Change password"}</button>
    </form>
  );
}
