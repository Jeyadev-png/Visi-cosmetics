export default function Marquee({ cod }) {
  const items = [cod ? "Cash on delivery available" : "Pay securely online", "Free shipping on every order", "Cruelty free", "Vegan", "Paraben free"];
  const row = (k) => (
    <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>
      {items.map((t) => (
        <span key={t} className="flex items-center">
          <span className="px-6">{t}</span>
          <img src="/images/flower.png" alt="" width="14" height="14" className="spin-slow w-3.5 h-3.5" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee bg-[#0A0A0A] text-white text-xs font-medium py-2.5 overflow-hidden" role="note" aria-label={`${items[0]}. ${items[1]}.`}>
      <div className="marquee-track flex w-max">{[0, 1, 2, 3].map(row)}</div>
    </div>
  );
}
