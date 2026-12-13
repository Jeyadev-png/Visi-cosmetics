"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelOrder({ token, paid }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function go() {
    if (!confirm(paid ? "Cancel this order? Your payment will be refunded." : "Cancel this order?")) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders/cancel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not cancel. Please try again.");
      router.refresh();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }
  return (
    <div className="space-y-2">
      <button onClick={go} disabled={busy} className="btn-outline px-7 py-3 text-xs font-semibold">{busy ? "Cancelling..." : "Cancel Order"}</button>
      {error && <p className="text-sm font-medium" role="alert">{error}</p>}
    </div>
  );
}
