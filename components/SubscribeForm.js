"use client";
import { useState } from "react";

export default function SubscribeForm() {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    setError("");
    const email = new FormData(e.target).get("email");
    const res = await fetch("/api/subscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    if (res?.ok) return setState("done");
    const data = await res?.json().catch(() => ({}));
    setError(data?.error || "Something went wrong. Try again.");
    setState("idle");
  }

  if (state === "done") return <p className="text-center text-[#D7FB5D] font-medium py-10">You are in. Thank you.</p>;
  return (
    <form onSubmit={submit} className="space-y-6">
      <input name="email" type="email" required maxLength={120} placeholder="ENTER YOUR EMAIL" aria-label="Email" className="w-full rounded-full border border-white/40 bg-transparent px-6 py-3.5 text-xs tracking-[0.1em] text-white placeholder:text-white/60 focus:outline-none focus:border-[#D7FB5D]" />
      {error && <p className="text-xs text-[#FF84C3] text-center">{error}</p>}
      <div className="flex flex-col items-center gap-2">
        <button aria-label="Subscribe" disabled={state === "busy"} className="w-20 h-20 rounded-full bg-[#D7FB5D] text-[#0A0A0A] text-2xl hover:bg-[#FF84C3] hover:rotate-[-45deg] transition-all duration-300 disabled:opacity-60">→</button>
        <span className="text-[11px] tracking-[0.12em] uppercase underline underline-offset-4 text-white">Subscribe</span>
      </div>
    </form>
  );
}
