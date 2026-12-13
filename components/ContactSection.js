import ContactForm from "@/components/ContactForm";
import { SITE } from "@/lib/content";

export default function ContactSection({ as: Tag = "h2" }) {
  return (
    <section id="contact" className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-neutral-200 bg-white overflow-hidden">
        <div className="lg:col-span-5 bg-[#0A0A0A] text-white p-8 sm:p-12 flex flex-col justify-between">
          <div className="space-y-6">
            <img src="/images/flask.png" alt="" width="58" height="82" className="bob w-10" />
            <Tag className="font-display text-3xl sm:text-5xl font-semibold leading-tight">Say hi.</Tag>
            <p className="text-sm text-neutral-300">Questions, orders, damaged parcels (send the unboxing video within 24 hours).</p>
            <div className="space-y-4 pt-4 border-t border-neutral-800 text-sm">
              <div>
                <div className="text-xs font-semibold text-[#D7FB5D]">Email</div>
                <div className="mt-1"><a href={`mailto:${SITE.email}`} className="inline-block py-1.5 hover:text-[#D7FB5D]">{SITE.email}</a></div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#D7FB5D]">Phone</div>
                <div className="mt-1"><a href={`tel:${SITE.phoneLink}`} className="inline-block py-1.5 hover:text-[#D7FB5D]">{SITE.phone}</a></div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#D7FB5D]">Instagram</div>
                <div className="mt-1"><a href={`https://instagram.com/${SITE.instagram}`} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 hover:text-[#D7FB5D]">@{SITE.instagram}</a></div>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#D7FB5D]">Address</div>
                <div className="mt-1 text-neutral-300">{SITE.address}</div>
              </div>
            </div>
          </div>
          <div className="pt-10 text-xs text-neutral-400">{SITE.city}</div>
        </div>
        <div className="lg:col-span-7 p-8 sm:p-12">
          <ContactForm email={SITE.email} phone={SITE.phone} />
        </div>
      </div>
    </section>
  );
}
