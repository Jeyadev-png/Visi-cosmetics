import fs from "node:fs";
import path from "node:path";

const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true });
const kind = (f) => (/\.(mp4|webm|mov)$/i.test(f) ? "video" : "image");

export function media() {
  const dir = path.join(process.cwd(), "public", "media");
  let files = [];
  try { files = fs.readdirSync(dir); } catch {}
  const ig = files.filter((f) => /^ig-.+\.(jpe?g|png|webp|mp4|webm|mov)$/i.test(f)).sort(natural).map((f) => ({ type: kind(f), src: "/media/" + f }));
  const heroVideo = files.find((f) => /^hero\.(mp4|webm)$/i.test(f));
  const heroPic = files.find((f) => /^hero\.(jpe?g|png|webp)$/i.test(f));
  const legacy = fs.existsSync(path.join(process.cwd(), "public", "hero.mp4")) ? "/hero.mp4" : null;
  return {
    heroVideo: heroVideo ? "/media/" + heroVideo : legacy,
    heroImage: heroPic ? "/media/" + heroPic : "/images/hero.jpg",
    ig,
    pick: (i) => (ig.length ? ig[i % ig.length] : null),
    hasIg: ig.length > 0,
  };
}
