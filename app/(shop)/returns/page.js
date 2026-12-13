import { SITE } from "@/lib/content";

export const metadata = { title: "Return & Refund Policy" };

export default function Returns() {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
      <div className="space-y-3 border-b border-neutral-200 pb-6">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold">Return &amp; Refund Policy</h1>
      </div>

      <div className="space-y-5 text-sm text-neutral-700 leading-relaxed">
        <p>VISI Beauty does not accept returns or exchanges for change of mind, incorrect shade selection, personal preference, or simply because a customer no longer wants the product.</p>
        <div className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#0A0A0A]">Mandatory Unboxing Video Requirement</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Customers must record a clear, continuous unboxing video when opening their delivered parcel.</li>
            <li>For claims involving damaged, defective, missing, or incorrectly delivered products, customers must contact VISI Beauty within <strong>24 hours of delivery</strong>.</li>
            <li>A clear unboxing video showing the original shipping packaging, shipping label, parcel opening, and product condition is required to support a damage or incorrect-item claim. Without an unboxing video, broken or defective pieces cannot be accepted.</li>
            <li>Customers should provide their order number, registered contact information, photographs where relevant, and the unboxing video.</li>
          </ul>
        </div>
        <p>Claims will be reviewed before a refund or replacement is approved, and customers will receive a response explaining the outcome. If a claim is approved, VISI Beauty will communicate the applicable refund or replacement process and timeline.</p>
        <p>Please note that the 24-hour reporting requirement is VISI Beauty's requested claim procedure and does not eliminate any non-waivable legal rights customers may have under applicable Indian consumer protection law.</p>
        <div className="rounded-2xl border border-[#FF84C3] bg-[#F4FDD2]/50 p-5">
          <strong className="text-[#0A0A0A] block mb-1">How to Submit a Claim:</strong>
          Email your order number, details, photographs, and continuous unboxing video to <a href={`mailto:${SITE.email}`} className="font-semibold underline">{SITE.email}</a> or contact us at <a href={`tel:${SITE.phoneLink}`} className="font-semibold">{SITE.phone}</a>.
        </div>
      </div>
    </section>
  );
}
