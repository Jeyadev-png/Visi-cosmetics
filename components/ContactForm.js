"use client";
import { useState } from "react";
import { TOPICS } from "@/lib/content";
import { useShop } from "./ShopProvider";

const field = "w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm focus:outline-none focus:border-[#FF84C3]";

export default function ContactForm({ email, phone }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useShop();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send your message. Please try again.");
      setSent(true);
      toast("Message Sent", "Thank you for contacting VISI Cosmetics.");
    } catch (err) {
      setError(err.message || "Network problem. Please try again.");
    }
    setBusy(false);
  }

  if (sent)
    return (
      <div className="rounded-2xl border border-[#FF84C3] bg-[#F4FDD2]/50 p-8 space-y-4">
        <div className="inline-block px-3.5 py-1 rounded-full bg-[#D7FB5D] text-[#0A0A0A] text-xs font-semibold">Message Received</div>
        <h3 className="font-display text-2xl font-semibold">Thank you for reaching out to VISI Cosmetics.</h3>
        <p className="text-sm text-neutral-700 leading-relaxed">Your note has been logged. You can also reach us directly at {email} or {phone}.</p>
        <button onClick={() => setSent(false)} className="btn-outline px-6 py-2.5 text-xs font-semibold">Send Another Note</button>
      </div>
    );

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-6">Send a Note</h2>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-2">Full Name *</label>
            <input name="name" type="text" required minLength={2} maxLength={80} placeholder="Your Name" className={field} />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-2">Email Address *</label>
            <input name="email" type="email" required placeholder="you@example.com" className={field} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-2">Topic</label>
          <select name="topic" className={field + " bg-white"}>
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-700 mb-2">Message *</label>
          <textarea name="message" rows={5} required minLength={5} maxLength={2000} placeholder="Include your order number if inquiring about an existing order..." className={field.replace("rounded-xl", "rounded-2xl")}></textarea>
        </div>
        {error && <p className="rounded-xl border border-neutral-900 bg-[#FAFAFA] p-3 text-sm font-medium" role="alert">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary px-8 py-3.5 text-sm font-medium">{busy ? "Sending..." : "Send Message"}</button>
      </form>
    </div>
  );
}
