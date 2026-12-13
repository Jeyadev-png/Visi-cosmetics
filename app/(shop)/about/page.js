import Link from "next/link";
import { media } from "@/lib/media";
import { PRODUCT_INFO } from "@/lib/content";
import Reveal from "@/components/Reveal";
import ScrollWords from "@/components/ScrollWords";
import ScrollImage from "@/components/ScrollImage";
import MediaTile from "@/components/MediaTile";

export const metadata = { title: "About" };
export const dynamic = "force-dynamic";

const cells = [
  ["/images/rabbit.png", "Cruelty free"],
  ["/images/plant.png", "Vegan"],
  ["/images/flask.png", "Paraben free"],
];

export default function About() {
  const m = media();
  const pic = m.pick(0) || { type: "image", src: m.heroImage };
  return (
    <>
      <section className="overflow-hidden border-b border-neutral-200">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-8 pt-12 sm:pt-20 pb-20 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 relative z-10">
            <h1 className="font-display font-medium leading-[0.9] text-[clamp(4rem,13vw,11rem)]">
              <span className="rise block">Be</span>
              <span className="serif rise block md:ml-[14%]" style={{ "--delay": "0.15s" }}>you.</span>
            </h1>
            <p className="rise mt-8 max-w-xs text-sm text-neutral-600" style={{ "--delay": "0.35s" }}>Good beauty should not cost a lot. Simple products, honest price.</p>
          </div>
          <div className="md:col-span-6">
            <ScrollImage className="mx-auto w-full max-w-[560px] aspect-square bg-[#F4FDD2]" style={{ borderRadius: "46% 54% 58% 42% / 52% 44% 56% 48%", transform: "rotate(-12deg)" }} from={1.35} base="rotate(12deg)">
              <MediaTile item={pic} tone="#F4FDD2" alt="" className="w-full h-full scale-[1.3] object-[70%_40%]" />
            </ScrollImage>
          </div>
        </div>
      </section>

      <section className="max-w-[1500px] mx-auto px-4 sm:px-8 py-24 sm:py-32">
        <ScrollWords text="Simple formula, *honest* price." as="h2" className="font-display font-medium text-[clamp(2.2rem,6vw,5rem)] leading-[1.05] max-w-5xl" />
        <div className="mt-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <Reveal className="md:col-span-5 md:col-start-7 space-y-5 text-sm text-neutral-700 leading-relaxed">
            <p>Visi started with a personal experience that made our founder look at beauty differently. It matters what goes into the products we use.</p>
            <p>Beauty should not have to be expensive. Visi brings affordability, quality and a more conscious approach together.</p>
            <p className="font-semibold text-[#0A0A0A]">Sirichandana Saripalli, founder</p>
          </Reveal>
        </div>
      </section>

      <section className="max-w-[1500px] mx-auto px-4 sm:px-8 pb-24 sm:pb-32">
        <div className="grid grid-cols-2 md:grid-cols-6 md:grid-rows-2 gap-4 md:h-[560px]">
          {cells.map(([src, t], i) => (
            <Reveal key={t} delay={i * 90} className="md:col-span-2 rounded-sm border border-neutral-200 p-6 flex flex-col justify-between min-h-[200px]">
              <img src={src} alt="" className="h-14 w-auto self-start drift" style={{ "--d": "5s", "--delay": `${i * 0.6}s` }} />
              <div className="font-display text-xl font-medium">{t}</div>
            </Reveal>
          ))}
          <Reveal delay={100} className="col-span-2 md:col-span-4 rounded-sm bg-[#0A0A0A] text-white p-8 sm:p-12 flex flex-col justify-center min-h-[220px] relative overflow-hidden">
            <img src="/images/flower-foot.png" alt="" className="spin-slow absolute -right-6 -bottom-6 w-32 opacity-90" />
            <div className="font-display text-3xl sm:text-5xl font-medium leading-[1.05] max-w-xl relative">Only what you need, <span className="serif text-[#D7FB5D]">nothing</span> you don't.</div>
          </Reveal>
          <Reveal delay={180} className="rounded-sm bg-[#D7FB5D] p-6 flex flex-col justify-between min-h-[200px]">
            <div className="font-display text-4xl lg:text-5xl font-medium">5</div>
            <div className="text-sm">shades</div>
          </Reveal>
          <Reveal delay={260} className="rounded-sm bg-[#FFE0F0] p-6 flex flex-col justify-between min-h-[200px]">
            <div className="font-display text-4xl lg:text-5xl font-medium break-words">{PRODUCT_INFO.volume}</div>
            <div className="text-sm">per gloss</div>
          </Reveal>
        </div>
        <div className="mt-14 max-w-xl mx-auto">
          <Link href="/shop" className="cta-bar !bg-[#0A0A0A] !text-white"><span className="flex-1 text-center">Shop the lineup</span><span className="go !bg-[#D7FB5D]">→</span></Link>
        </div>
      </section>
    </>
  );
}
