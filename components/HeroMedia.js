"use client";
import { useRef, useState } from "react";

const frame = "relative aspect-[4/3] w-full rounded-3xl border border-neutral-300 bg-[#FAFAFA] overflow-hidden";

export default function HeroMedia({ video, image }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(true);

  if (video)
    return (
      <div className={frame}>
        <video ref={ref} src={video} poster={image} autoPlay muted loop playsInline preload="metadata" className="w-full h-full object-cover" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
        <button onClick={() => (playing ? ref.current.pause() : ref.current.play())} className="absolute bottom-4 right-4 btn-primary px-4 py-2 text-xs font-medium">
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    );

  return (
    <div className={frame}>
      {image && <img src={image} alt="Visi lip gloss" className="kb w-full h-full object-cover object-[72%_40%]" />}
    </div>
  );
}
