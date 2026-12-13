"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { loadRazorpay } from "@/lib/razorpay-client";

export default function PayNow({ token }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const open = useRef(false);

  useEffect(() => {
    let n = 0;
    const t = setInterval(() => {
      if (open.current) return;
      router.refresh();
      if (++n > 45) clearInterval(t);
    }, 4000);
    return () => clearInterval(t);
  }, [router]);

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders/pay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 409) router.refresh();
        throw new Error(data.error || "Could not start payment. Please try again.");
      }
      await loadRazorpay();
      open.current = true;
      const p = data.pay;
      new window.Razorpay({
        key: p.key, order_id: p.orderId, amount: p.amount, name: "VISI Cosmetics",
        prefill: { name: p.name, email: p.email, contact: p.phone },
        theme: { color: "#0A0A0A" },
        handler: async (r) => {
          await fetch("/api/payment/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(r) }).catch(() => {});
          open.current = false;
          router.refresh();
        },
        modal: { ondismiss: () => { open.current = false; setBusy(false); } },
      }).open();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2">
      <button onClick={pay} disabled={busy} className="btn-primary px-7 py-3 text-xs font-semibold">{busy ? "Please wait..." : "Pay Now"}</button>
      {error && <p className="text-sm font-medium" role="alert">{error}</p>}
    </div>
  );
}
