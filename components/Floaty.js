import Parallax from "./Parallax";

const SIZE = { "flower": 98, "flower-foot": 138, "rabbit": 82, "plant": 66, "flask": 58 };

export default function Floaty({ name, w = 56, pos = "", speed = 0.12, r = 0, d = 6, delay = 0, spin = false, show = "hidden md:block" }) {
  return (
    <Parallax speed={speed} className={`absolute pointer-events-none select-none ${show} ${pos}`}>
      <img src={`/images/${name}.png`} alt="" width={SIZE[name]} className={spin ? "spin-slow" : "drift"} style={{ width: w, height: "auto", "--r": `${r}deg`, "--d": `${d}s`, "--delay": `${delay}s` }} />
    </Parallax>
  );
}
