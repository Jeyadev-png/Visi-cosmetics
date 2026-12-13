"use client";
import MediaTile from "./MediaTile";
import Parallax from "./Parallax";

const COLS = [
  { speed: 0.12, items: [["aspect-[3/4]", "#FFE0F0"], ["aspect-square", "#F4FDD2"], ["aspect-[4/5]", "#FFEBDD"]] },
  { speed: -0.08, items: [["aspect-[4/5]", "#F4FDD2"], ["aspect-[3/4]", "#FFD1E8"], ["aspect-square", "#EAFBB0"]] },
  { speed: 0.18, items: [["aspect-square", "#FFEBDD"], ["aspect-[3/4]", "#FFE0F0"], ["aspect-[4/5]", "#F4FDD2"]] },
];

export default function GalleryScatter({ items }) {
  let n = 0;
  return (
    <div className="relative max-w-[1500px] mx-auto px-4 sm:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0 z-10 hidden md:block mix-blend-difference text-white">
        <div className="sticky top-[42vh] text-center">
          <div className="font-display font-medium text-[clamp(3rem,8vw,7rem)] leading-[0.9]">Glow Up</div>
          <div className="serif text-[clamp(3rem,8vw,7rem)] leading-[0.9]">Gallery</div>
        </div>
      </div>
      <div className="md:hidden text-center pt-6 pb-10">
        <div className="font-display font-medium text-6xl leading-[0.9]">Glow Up</div>
        <div className="serif text-6xl leading-[0.9]">Gallery</div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8 pb-24 pt-10 md:pt-24">
        {COLS.map((col, ci) => (
          <Parallax key={ci} speed={col.speed} className={"space-y-4 sm:space-y-8 " + (ci === 2 ? "hidden md:block" : "") + (ci === 1 ? " md:pt-24" : "")}>
            {col.items.map(([ratio, tone]) => (
              <MediaTile key={n} item={items.length ? items[n++ % items.length] : (n++, null)} tone={tone} alt="" className={`w-full ${ratio} rounded-sm`} />
            ))}
          </Parallax>
        ))}
      </div>
    </div>
  );
}
