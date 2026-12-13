"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const field = "w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:border-[#FF84C3]";

export default function TrackForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.target))) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok) {
      setError(data?.error || "Network problem. Please try again.");
      return setBusy(false);
    }
    router.push(`/order/${data.token}`);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label className="block text-xs font-medium text-neutral-700 mb-2">Order Number *</label>
        <input name="number" required placeholder="#1001" className={field} />
      </div>
      <div>
        <label className="block text-xs font-medium text-neutral-700 mb-2">Mobile Number *</label>
        <input name="phone" required inputMode="numeric" maxLength={10} placeholder="9876543210" className={field} />
      </div>
      {error && <p className="rounded-xl border border-neutral-900 bg-[#FAFAFA] p-3 text-sm font-medium" role="alert">{error}</p>}
      <button disabled={busy} className="btn-primary px-8 py-3.5 text-sm font-medium">{busy ? "Searching..." : "Find Order"}</button>
    </form>
  );
}
