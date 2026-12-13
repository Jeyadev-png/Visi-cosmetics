import Link from "next/link";
import { catalog } from "@/lib/catalog";
import { REVIEWS, SITE } from "@/lib/content";
import { media } from "@/lib/media";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import ScrollWords from "@/components/ScrollWords";
import ScrollImage from "@/components/ScrollImage";
import DrawPath from "@/components/DrawPath";
import HScroll from "@/components/HScroll";
import Smears from "@/components/Smears";
import Parallax from "@/components/Parallax";
import MediaTile from "@/components/MediaTile";
import ShadeCard from "@/components/ShadeCard";
import ContactSection from "@/components/ContactSection";

export const dynamic = "force-dynamic";

const perks = [
  ["/images/rabbit.png", "Cruelty free", "Never tested on animals."],
  ["/images/plant.png", "Vegan", "No animal ingredients."],
  ["/images/flask.png", "Paraben free", "Nothing you do not need."],
];

const ig = `https://instagram.com/${SITE.instagram}`;

export default async function Home() {
  const product = (await catalog())[0];
  const m = media();
  const shades = product?.variants || [];

  return (
    <>
      <Hero video={m.heroVideo} image={m.heroImage} />

      <div className="relative z-10 bg-white overflow-x-clip">
        <section className="max-w-[1500px] mx-auto px-4 sm:px-8 pt-24 sm:pt-36 pb-24 relative">
          <Reveal className="relative">
            <h2 className="font-display font-medium uppercase leading-[1.02] tracking-tight text-[clamp(2.2rem,6.4vw,5.6rem)] max-w-4xl">
              Hydrating, <span className="whitespace-nowrap">non-sticky</span>
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-end gap-6 sm:gap-12 mt-4">
              <p className="max-w-[260px] text-sm text-neutral-600">Glassy shine that feels like nothing. Honest products at a fair price.</p>
              <span className="serif text-[clamp(3rem,8vw,7rem)] leading-[0.9] underline decoration-1 underline-offset-8">lip gloss.</span>
            </div>
          </Reveal>

          <DrawPath className="hidden md:block absolute right-[4%] top-8 w-[34%] max-w-[480px] h-auto" viewBox="0 0 400 560" d="M10 20 C 330 0, 420 160, 300 330 C 230 430, 180 470, 210 540" size={56} />

          <div className="relative mt-10 md:mt-0 md:min-h-[780px] flex md:block justify-center">
            <div className="relative md:absolute md:left-[28%] md:top-0 w-full max-w-[420px] md:w-[46%] md:max-w-[640px]">
              <div className="aspect-[4/5] md:aspect-[5/6] rounded-[50%] overflow-hidden rotate-[-14deg] md:rotate-[-24deg] bg-[#F4FDD2] mx-auto">
                <ScrollImage className="w-full h-full" from={1.2} base="rotate(24deg)">
                  <MediaTile item={m.pick(0) || { type: "image", src: m.heroImage }} tone="#F4FDD2" alt="Visi lip gloss" className="w-full h-full scale-[1.15] object-[70%_40%]" />
                </ScrollImage>
              </div>
            </div>

            <div className="md:absolute md:left-0 md:top-[34%] md:w-[220px] hidden md:block"><Parallax decor={false} speed={0.12}><PerkCard perk={perks[0]} delay={0} /></Parallax></div>
            <div className="md:absolute md:left-[8%] md:bottom-[2%] md:w-[220px] hidden md:block"><Parallax decor={false} speed={-0.1}><PerkCard perk={perks[1]} delay={120} /></Parallax></div>
            <div className="md:absolute md:right-[2%] md:bottom-[4%] md:w-[220px] hidden md:block"><Parallax decor={false} speed={0.16}><PerkCard perk={perks[2]} delay={240} /></Parallax></div>
          </div>

          <div className="md:hidden grid gap-4 mt-8">
            {perks.map((p, i) => <PerkCard key={p[1]} perk={p} delay={i * 80} />)}
          </div>
        </section>

        <section className="border-t border-neutral-200 pt-24 sm:pt-32 pb-24">
          <div className="max-w-[1500px] mx-auto px-4 sm:px-8">
            <ScrollWords text="EXPLORE *the shades*" className="font-display font-medium uppercase text-center leading-[0.95] text-[clamp(3rem,10vw,9rem)]" />
            <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <ScrollImage className="hidden lg:block lg:col-span-4 aspect-[3/4] rounded-sm bg-[#F4FDD2]" from={1.25}>
                <MediaTile item={m.pick(1)} tone="#F4FDD2" alt="" className="w-full h-full" />
              </ScrollImage>
              <div className="lg:col-span-8 min-w-0">
                <Reveal>
                  <h3 className="font-display text-2xl sm:text-3xl text-neutral-500 leading-tight">For shiny, comfortable lips,<br /><span className="serif text-[#0A0A0A]">pick your shade</span></h3>
                </Reveal>
                <div className="mt-6">
                  <HScroll label="Shades">
                    {shades.map((s, i) => <ShadeCard key={s.id} shade={s} slug={product.slug} i={i} className="snap-start shrink-0 w-[72%] sm:w-[300px]" />)}
                  </HScroll>
                </div>
                <div className="mt-8"><Link href="/shop" className="cta-bar !bg-[#0A0A0A] !text-white max-w-sm"><span className="flex-1 text-center">View all</span><span className="go !bg-[#D7FB5D]">→</span></Link></div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative bg-[#F6F6F6] overflow-hidden min-h-[110vh] flex items-center">
          <Smears colors={shades.length ? shades.map((s) => s.color) : ["#9E1B24"]} />
          <div className="relative max-w-[1500px] w-full mx-auto px-4 sm:px-8 py-28">
            <Reveal className="inline-flex items-center rounded-full border border-neutral-400 px-5 py-1.5 text-[10px] uppercase tracking-[0.14em] bg-white/60">Our ethos</Reveal>
            <Parallax decor={false} speed={0.07} className="mt-6 font-display font-semibold uppercase leading-[0.86] tracking-tight text-[#2B2B2B] text-[clamp(4rem,15vw,13rem)]">
              <Reveal as="div">Shine</Reveal>
              <Reveal as="div" delay={120}><span className="serif normal-case font-normal text-[0.9em] ml-[6vw]">without</span></Reveal>
              <Reveal as="div" delay={240}>Stick.</Reveal>
            </Parallax>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <Link href="/about" className="group flex items-center gap-3 text-[11px] uppercase tracking-[0.12em]">
                <span className="w-14 h-14 rounded-full bg-[#0A0A0A] text-[#D7FB5D] flex items-center justify-center text-lg group-hover:bg-[#FF84C3] group-hover:text-[#0A0A0A] group-hover:rotate-[-45deg] transition-all duration-300">→</span>
                <span className="underline underline-offset-4">Our story</span>
              </Link>
              <div className="grid grid-cols-2 gap-8 text-xs text-neutral-600">
                <div><div className="font-semibold text-[#0A0A0A] mb-1">Hydrating</div>Soft all day.</div>
                <div><div className="font-semibold text-[#0A0A0A] mb-1">Non-sticky</div>Light as nothing.</div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#1D1D1D] text-white py-24 sm:py-32">
          <div className="max-w-[1500px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <Reveal className="lg:col-span-7 bg-white text-[#0A0A0A] rounded-sm overflow-hidden">
              <a href={ig} target="_blank" rel="noopener noreferrer" className="block group">
                <div className="relative aspect-[4/3] bg-[#F4FDD2] overflow-hidden">
                  <Parallax speed={-0.1} className="w-full h-full scale-[1.25]"><MediaTile item={m.pick(2)} tone="#F4FDD2" alt="" className="w-full h-full" /></Parallax>
                  <span className="absolute top-4 left-4 bg-white rounded-full text-[10px] uppercase tracking-[0.12em] px-3 py-1">Featured</span>
                </div>
                <div className="p-6"><h3 className="font-display text-xl sm:text-2xl">Swatches on real lips, no filter.</h3><p className="text-xs text-neutral-500 mt-2">@{SITE.instagram}</p></div>
              </a>
            </Reveal>
            <div className="lg:col-span-5 flex flex-col gap-8">
              <Reveal className="text-center">
                <div className="serif text-5xl sm:text-6xl leading-none">behind</div>
                <div className="font-display font-medium uppercase text-4xl sm:text-5xl leading-none mt-1">the gloss</div>
                <p className="text-xs text-white/50 mt-3">Shades, swatches and packing days.</p>
              </Reveal>
              <div className="grid grid-cols-2 gap-4">
                {[3, 4].map((n, i) => (
                  <Reveal key={n} delay={i * 120} className="bg-white text-[#0A0A0A] rounded-sm overflow-hidden">
                    <a href={ig} target="_blank" rel="noopener noreferrer" className="block group">
                      <div className="aspect-[4/5] overflow-hidden bg-[#FFE0F0]"><Parallax speed={i ? 0.1 : -0.1} className="w-full h-full scale-[1.25]"><MediaTile item={m.pick(n)} tone={i ? "#FFE0F0" : "#F4FDD2"} alt="" className="w-full h-full" /></Parallax></div>
                      <div className="p-3 text-xs">{i ? "Shade check" : "Packing day"}</div>
                    </a>
                  </Reveal>
                ))}
              </div>
              <a href={ig} target="_blank" rel="noopener noreferrer" className="self-center flex items-center gap-3 text-[11px] uppercase tracking-[0.12em]"><span className="w-12 h-12 rounded-full bg-[#D7FB5D] text-[#0A0A0A] flex items-center justify-center">↗</span>See all</a>
            </div>
          </div>
        </section>

        <section className="max-w-[1500px] mx-auto px-4 sm:px-8 py-24 sm:py-32">
          <ScrollWords text="Worn by *real people*" className="font-display font-medium uppercase text-center leading-[0.95] text-[clamp(2.4rem,7vw,6rem)]" />
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
            {REVIEWS.map((r, i) => (
              <Parallax key={i} decor={false} speed={[0.06, -0.05, 0.1][i % 3]}><Reveal delay={i * 100}>
                <figure className="pop h-full rounded-sm border border-neutral-200 bg-white overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] overflow-hidden"><Parallax speed={i % 2 ? -0.08 : 0.08} className="w-full h-full scale-[1.25]"><MediaTile item={r.photo ? { type: "image", src: r.photo } : null} alt={r.name} tone={["#FFE0F0", "#F4FDD2", "#FFEBDD"][i % 3]} className="w-full h-full" /></Parallax></div>
                  <figcaption className="p-5 space-y-2 flex-1">
                    <div className="text-sm text-[#D6408F]" aria-label="5 stars">★★★★★</div>
                    <p className={"text-sm leading-relaxed " + (r.placeholder ? "text-neutral-400 italic" : "text-neutral-700")}>"{r.text}"</p>
                    <div className="text-xs font-semibold pt-1">{r.name}</div>
                  </figcaption>
                </figure>
              </Reveal></Parallax>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden border-t border-neutral-200 py-24 md:py-0 md:min-h-[120vh]">
          <div className="relative z-10 flex flex-col items-center md:absolute md:inset-0 md:justify-center text-center px-4">
            <Reveal><div className="serif text-[clamp(3.5rem,9vw,8rem)] leading-[0.85]">on</div></Reveal>
            <Reveal delay={100}><div className="serif text-[clamp(3.5rem,9vw,8rem)] leading-[0.85]">instagram</div></Reveal>
            <a href={ig} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-4 rounded-full border border-neutral-400 pl-8 pr-1.5 py-1.5 text-[11px] uppercase tracking-[0.12em] hover:bg-[#D7FB5D] transition-colors">@{SITE.instagram}<span className="w-10 h-10 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center">↗</span></a>
          </div>
          <div className="hidden md:block">
            {[
              ["left-[5%] top-[8%] w-[17%] aspect-[3/4]", 0.14, 0, "#FFE0F0"],
              ["left-[26%] top-[46%] w-[12%] aspect-square", -0.1, 1, "#F4FDD2"],
              ["right-[6%] top-[5%] w-[15%] aspect-[3/4]", 0.18, 2, "#FFEBDD"],
              ["right-[26%] top-[50%] w-[13%] aspect-[4/5]", -0.14, 3, "#F4FDD2"],
              ["left-[40%] top-[4%] w-[10%] aspect-square", 0.22, 4, "#FFD1E8"],
              ["left-[4%] bottom-[4%] w-[13%] aspect-[4/5]", -0.2, 5, "#EAFBB0"],
            ].map(([pos, sp, n, tone]) => (
              <Parallax key={n} speed={sp} className={`absolute ${pos}`}>
                <a href={ig} target="_blank" rel="noopener noreferrer" className="block w-full h-full"><MediaTile item={m.pick(n)} tone={tone} alt="" className="w-full h-full rounded-sm" /></a>
              </Parallax>
            ))}
          </div>
          <div className="md:hidden grid grid-cols-2 gap-3 mt-12 px-4">
            {[0, 1, 2, 3].map((n) => <MediaTile key={n} item={m.pick(n + 6)} tone={["#FFE0F0", "#F4FDD2", "#FFEBDD", "#EAFBB0"][n]} alt="" className="w-full aspect-[4/5] rounded-sm" />)}
          </div>
        </section>

        <ContactSection />
      </div>
    </>
  );
}

function PerkCard({ perk: [src, title, text], delay }) {
  return (
    <Reveal delay={delay}>
      <div className="rounded-xl bg-[#F6F6F6] p-6 text-center space-y-3 pop">
        <div className="w-14 h-14 rounded-full bg-white mx-auto flex items-center justify-center"><img src={src} alt="" className="h-9 w-auto drift" style={{ "--d": "5s" }} /></div>
        <div className="font-display font-medium text-sm">{title}</div>
        <p className="text-xs text-neutral-600 leading-relaxed">{text}</p>
      </div>
    </Reveal>
  );
}
