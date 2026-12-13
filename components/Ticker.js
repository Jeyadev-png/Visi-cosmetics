export default function Ticker({ words = [], reverse = false }) {
  const row = (k) => (
    <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>
      {words.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-8 font-display text-4xl sm:text-6xl font-semibold tracking-tight whitespace-nowrap">{w}</span>
          <img src="/images/flower.png" alt="" width="98" className="spin-slow w-9 sm:w-12 h-auto" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden bg-[#D7FB5D] text-[#0A0A0A] py-5 sm:py-7 border-y border-[#0A0A0A]" role="presentation">
      <div className={"flex w-max " + (reverse ? "ticker-rev" : "ticker-track")}>{[0, 1, 2, 3].map(row)}</div>
    </div>
  );
}
