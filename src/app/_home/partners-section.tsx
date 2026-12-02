"use client";

import { animate, type AnimationSequence } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

import { figmaHeadingClass, type HomePartner } from "@/app/_home/home-config";

function PartnerOrbit({ artwork, count }: { artwork: ReactNode; count?: number }) {
  const scope = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    const viewport = viewportRef.current;
    if (!root || !viewport) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let playback: ReturnType<typeof animate> | null = null;
    let disposed = false;
    let loading = false;
    async function initialize(): Promise<void> {
      if (loading || preference.matches) return;
      loading = true;
      try {
        const { partnerMotion } = await import("@/app/_home/partner-motion");
        if (disposed) return;
        const sequence: AnimationSequence = [];
        for (const track of partnerMotion) {
          const element = root!.querySelector<HTMLElement>(
            `[data-node-id="${track.id}"]`,
          );
          if (!element)
            throw new Error(`Missing Figma partner node ${track.id}`);
          element.style.setProperty("--motion-translate-x", "0");
          element.style.setProperty("--motion-translate-y", "0");
          element.style.transformOrigin = track.origin;
          sequence.push([
            element,
            {
              "--motion-translate-x": track.x,
              "--motion-translate-y": track.y,
            },
            {
              at: 0,
              duration: track.duration,
              ease: track.ease,
              "--motion-translate-x": { times: track.xTimes, ease: track.ease },
              "--motion-translate-y": { times: track.yTimes, ease: track.ease },
            },
          ]);
        }

        playback = animate(sequence, { repeat: Infinity, autoplay: false });
        syncPlayback();
      } catch {
        loading = false;
      }
    }
    let inView = false;

    const syncPlayback = (): void => {
      if (!playback) {
        root.dataset.orbitState = preference.matches ? "reduced" : "paused";
        if (inView && !preference.matches) void initialize();
        return;
      }
      if (preference.matches) {
        playback.pause();
        playback.time = 0;
        root.dataset.orbitState = "reduced";
      } else if (inView && !document.hidden) {
        playback.play();
        root.dataset.orbitState = "running";
      } else {
        playback.pause();
        root.dataset.orbitState = "paused";
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(viewport);
    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void initialize();
      },
      { rootMargin: "400px" },
    );
    preloadObserver.observe(viewport);
    document.addEventListener("visibilitychange", syncPlayback);
    preference.addEventListener("change", syncPlayback);
    syncPlayback();

    return () => {
      observer.disconnect();
      preloadObserver.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      preference.removeEventListener("change", syncPlayback);
      disposed = true;
      playback?.cancel();
    };
  }, []);

  return (
    <div
      ref={scope}
      className="relative h-[clamp(300px,42.5vw,900px)] w-full shrink-0 overflow-hidden [container-type:size]"
      data-partner-orbit
    >
      <div
        ref={viewportRef}
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute bottom-0 left-1/2 h-[612px] w-[1440px] origin-bottom -translate-x-1/2 scale-[max(calc(100cqw/1440px),calc(100cqh/612px))] select-none">
          <div className="relative h-[1962px] w-[1440px] -translate-y-[1350px]">
            {artwork}
          </div>
        </div>
      </div>
      <p className="absolute bottom-[10%] left-1/2 -translate-x-1/2 text-center">
        <span className="block font-(family-name:--font-home-stat) text-[clamp(2.5rem,6.25vw,5.625rem)] leading-none font-bold text-[#f5f3fa] drop-shadow-[0_0_7px_#486fc8]">
          {count ?? "50+"}
        </span>
        <span className="mt-2 block font-(family-name:--font-landing) text-[clamp(.875rem,2.2vw,2rem)] font-bold whitespace-nowrap text-[#c9b6f5]">
          {count === undefined ? "CAMPUS PARTNERS" : "FEATURED PARTNERS"}
        </span>
      </p>
    </div>
  );
}

export function PartnersSection({
  artwork,
  orbitArtwork,
  partners,
}: {
  artwork: ReactNode;
  orbitArtwork: ReactNode;
  partners?: readonly HomePartner[];
}) {
  return (
    <section
      id="partners"
      aria-labelledby="partners-title"
      className="relative isolate flex w-full flex-col overflow-hidden bg-[#141237] font-(family-name:--font-home-body) text-[#eeeaf7]"
      data-home-section="partners"
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden select-none [container-type:size]"
        aria-hidden="true"
      >
        <div className="absolute top-0 left-1/2 h-[1962px] w-[1440px] origin-top -translate-x-1/2 scale-[max(calc(100cqw/1440px),calc(100cqh/1962px))]">
          {artwork}
        </div>
      </div>
      <div className="relative z-10 mx-auto flex w-full shrink-0 flex-col items-center px-5 pt-[max(7rem,33.3vw)] text-center sm:px-8">
        <p className="max-w-4xl text-[clamp(1rem,1.95vw,1.75rem)] leading-snug text-white/80">
          Meaningful initiatives take more than one team to launch.
        </p>
        <p className="mt-4 max-w-[780px] text-[clamp(1.25rem,2.5vw,2.25rem)] leading-tight text-white/85">
          We owe it to our{" "}
          <strong className="font-semibold text-[#d7d0e4]">partners</strong> who
          help power our events, projects, and learning spaces
        </p>
        <h2 id="partners-title" className={`${figmaHeadingClass} mt-[max(5rem,29vw)]`}>
          Expanding our orbit
        </h2>
        <p className="mt-3 max-w-6xl text-[clamp(1rem,2.08vw,1.875rem)] font-medium text-[#c9b6f5]">
          The companies, student communities, and organizations building with us
        </p>
        <button
          type="button"
          disabled
          className="mt-8 mb-10 min-h-12 w-full max-w-[584px] rounded-full bg-linear-to-r from-[#aba9f2] to-[#b29aee] px-5 py-3 font-(family-name:--font-landing) text-[clamp(1rem,1.67vw,1.5rem)] font-semibold text-[#121212] shadow-[0_0_20px_#b6a1dc80] lg:min-h-[79px]"
        >
          View Leaderboard <span aria-hidden="true" className="ml-2">›</span>
        </button>
      </div>
      <PartnerOrbit artwork={orbitArtwork} count={partners?.length} />
    </section>
  );
}
