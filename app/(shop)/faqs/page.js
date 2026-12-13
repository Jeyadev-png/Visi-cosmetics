import { catalog, unitPrice } from "@/lib/catalog";
import { rupees } from "@/lib/money";
import { SITE, PRODUCT_INFO } from "@/lib/content";
import { codEnabled } from "@/lib/settings";
import { countWord } from "@/lib/shade";

export const dynamic = "force-dynamic";
export const metadata = { title: "FAQs" };

const list = (a) => (a.length > 1 ? a.slice(0, -1).join(", ") + ", and " + a[a.length - 1] : a[0] || "");

export default async function Faqs() {
  const products = await catalog();
  const shades = products[0]?.variants || [];
  const n = countWord(shades.length).toLowerCase();
  const faqs = [
    { q: "What is VISI Beauty?", a: "VISI Cosmetics (VISI Beauty) is an Indian beauty brand founded by Sirichandana Saripalli, focused on thoughtfully formulated products that bring together quality, affordability, and a conscious approach to everyday beauty." },
    { q: "What products do you sell?", a: `We offer the VISI Hydrating Lip Gloss (${PRODUCT_INFO.volume}) in ${n} shades: ${list(shades.map((s) => s.name))}, priced at ${rupees(unitPrice(products))} each.` },
    { q: "How do I choose a lip gloss shade?", a: `Our ${n} shades are balanced with fine pigments to complement a wide spectrum of skin tones: ${list(shades.map((s) => `${s.name} (${s.finish.toLowerCase()})`))}.` },
    { q: "How do I place an order?", a: `Select your preferred shade on the Home or Shop page, click Add to Bag or Buy Now, enter your complete Indian delivery address and email on the checkout page, and ${codEnabled() ? "pay online via Razorpay or choose cash on delivery." : "complete your prepaid payment via Razorpay."}` },
    { q: "What are the shipping charges?", a: "We currently offer Free Shipping on all orders." },
    { q: "Do you accept returns?", a: "VISI Beauty does not accept returns or exchanges for change of mind, incorrect shade selection, personal preference, or simply because a customer no longer wants the product. Returns or replacements are reviewed only for damaged, defective, missing, or incorrectly delivered items supported by a continuous unboxing video." },
    { q: "Is an unboxing video required for damage claims?", a: "Yes. Customers must record a clear, continuous unboxing video showing the original shipping packaging, shipping label, parcel opening, and product condition, and report the claim within 24 hours of delivery." },
    { q: "How can I contact customer support?", a: `You can reach us by email at ${SITE.email}, by phone at ${SITE.phone}, or on Instagram at @${SITE.instagram}.` },
  ];

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
      <div className="space-y-3 border-b border-neutral-200 pb-6">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold">FAQs</h1>
      </div>
      <div className="space-y-4">
        {faqs.map((item) => (
          <div key={item.q} className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#0A0A0A]">{item.q}</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
