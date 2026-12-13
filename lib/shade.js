const mix = (hex, to, t) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (to[i] - v) * t));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};

export const tintOf = (v) => v.tint || mix(v.color, [0, 0, 0], 0.06);
export const sheenOf = (v) => v.sheen || mix(v.color, [255, 255, 255], 0.45);
export const codeOf = (v, i) => v.code || String(i + 1).padStart(2, "0");
const words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
export const countWord = (n) => words[n] || String(n);
export const softOf = (v) => mix(v.color, [255, 255, 255], 0.84);
export const CARD_TONES = ["#FFE0F0", "#F4FDD2", "#FFEBDD", "#FFD1E8", "#EAFBB0"];
