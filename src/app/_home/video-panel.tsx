"use client";

import Image from "next/image";
import { useState } from "react";
import { AvpConstellations } from "./avp-constellations";

export function VideoPanel({ video }: { video: { src: string | null; title: string } }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative isolate mx-auto mt-[clamp(2rem,4vw,4rem)] w-full max-w-[1058px] rounded-[20px] border-[1.5px] border-[#c5b9ee] bg-[#0b092e]/50 p-[clamp(.75rem,2.25vw,2.25rem)] lg:translate-x-[min(1.67vw,24px)]">
      <AvpConstellations />
      <div className="relative aspect-[1092/610] overflow-hidden rounded-xl bg-[#161331] sm:rounded-[20px]">
        {playing && video.src && !failed ? (
          <video className="size-full" src={video.src} aria-label={video.title} controls autoPlay playsInline preload="none" onError={() => setFailed(true)} />
        ) : (
          <>
            <Image src="/home/avp/image2835.png" alt="Google Developer Groups on Campus at Pamantasan ng Lungsod ng Maynila, 2025–26 community video poster" width={1092} height={610} sizes="(max-width:1080px) 90vw, 995px" className="h-auto w-full" />
            {video.src && !failed && (
              <button type="button" aria-label={`Play ${video.title}`} onClick={() => setPlaying(true)} className="absolute inset-0 m-auto grid size-16 place-items-center rounded-full border border-[#c5b9ee] bg-[#141237]/90 text-2xl text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">▶</button>
            )}
            {!video.src && <span className="sr-only">Community video not available yet.</span>}
            {failed && <p role="status" className="absolute inset-x-0 bottom-0 bg-[#141237]/90 p-3 text-sm text-white">Video unavailable. Please try again later.</p>}
          </>
        )}
      </div>
    </div>
  );
}
