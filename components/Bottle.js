import { tintOf, sheenOf } from "@/lib/shade";

export default function Bottle({ shade, size = "w-44 h-80" }) {
  if (shade.image)
    return <img src={`/api/img/${shade.image}`} alt={`VISI Hydrating Lip Gloss in ${shade.name}`} className={`${size} mx-auto select-none object-contain`} />;
  return (
    <svg viewBox="0 0 180 340" className={`${size} mx-auto select-none`} role="img" aria-label={`VISI Hydrating Lip Gloss in ${shade.name}`}>
      <rect x="48" y="18" width="84" height="90" rx="14" fill="#0A0A0A" />
      <rect x="48" y="104" width="84" height="14" rx="4" fill="#D7FB5D" />
      <rect x="42" y="118" width="96" height="202" rx="22" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="1.5" />
      <rect x="50" y="128" width="80" height="182" rx="16" fill={tintOf(shade)} />
      <rect x="59" y="138" width="9" height="162" rx="4.5" fill={sheenOf(shade)} opacity="0.78" />
      <line x1="90" y1="118" x2="90" y2="262" stroke="#0A0A0A" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.28" />
      <path d="M84 262 L96 262 L94 286 C94 291 86 291 86 286 Z" fill="#0A0A0A" opacity="0.38" />
      <rect x="54" y="186" width="72" height="58" rx="10" fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="1" />
      <text x="90" y="213" textAnchor="middle" fontFamily="'Dancing Script', cursive" fontWeight="700" fontSize="25" fill="#0A0A0A">Visi</text>
      <text x="90" y="229" textAnchor="middle" fontFamily="'General Sans', sans-serif" fontWeight="600" fontSize="7" letterSpacing="1.2" fill="#0A0A0A">LIP GLOSS</text>
      <text x="90" y="240" textAnchor="middle" fontFamily="'General Sans', sans-serif" fontWeight="600" fontSize="6.2" fill="#D6408F">{shade.name.toUpperCase()}</text>
    </svg>
  );
}
