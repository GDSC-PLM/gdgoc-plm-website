"use client";

import { MediaImage as Image } from "@/components/shared/media-image";
import { contentMedia } from "@/content/media";
import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  homeButtonClass,
  homeGames,
  figmaHeadingClass,
  type HomeGame,
} from "@/app/_home/home-config";

function GameIcon({
  game,
  small = false,
}: {
  game: HomeGame;
  small?: boolean;
}) {
  return (
    <span
      className={
        small
          ? "relative size-11 shrink-0 overflow-hidden rounded-xl border-2 border-[#fbe29b]"
          : "relative h-14 w-[68px] shrink-0 overflow-hidden rounded-xl lg:h-[73px] lg:w-[90px]"
      }
    >
      {game.icon && <Image
        src={game.icon}
        width={400}
        height={400}
        alt=""
        unoptimized
        className={`absolute max-w-none ${game.iconClass}`}
      />}
    </span>
  );
}

function GameRowContent({ game }: { game: HomeGame }) {
  return (
    <>
      <GameIcon game={game} />
      <span className="flex min-w-0 flex-1 flex-col gap-1 text-left">
        <span className="text-lg leading-snug font-bold text-[#f5f3fa] sm:text-xl lg:text-[clamp(1.25rem,1.95vw,1.75rem)]">
          {game.title}
        </span>
        <span className="text-sm leading-snug text-[#c5b9ee] sm:text-base lg:text-[clamp(1rem,1.4vw,1.25rem)]">
          {game.description}
        </span>
        <span className="flex items-center gap-1 text-xs leading-relaxed text-[#b3a8cd] lg:text-base">
          <Image
            src="/home/games/bxs-user.svg"
            width={20}
            height={20}
            alt=""
            className="size-4"
          />
          Made by: {game.creator}
        </span>
      </span>
    </>
  );
}

function GameDetail({ game }: { game: HomeGame }) {
  const details = game.details;
  if (!details) return null;
  const localCover = contentMedia[details.cover as keyof typeof contentMedia];

  return (
    <div className="flex w-full flex-col gap-4 text-sm leading-relaxed text-[#d7d0e4]">
      <div className="relative h-28 shrink-0 overflow-hidden rounded-xl">
        {details.cover && <Image
          src={localCover ?? details.cover}
          placeholder={localCover ? "blur" : "empty"}
          unoptimized={!localCover}
          width={details.coverWidth}
          height={details.coverHeight}
          alt=""
          sizes="(min-width:1024px) 540px, 90vw"
          className="absolute inset-0 h-full w-full object-cover"
        />}
        <div className="absolute inset-0 bg-linear-to-b from-transparent to-black/75" />
        <div className="absolute right-4 bottom-3 left-4 flex items-center gap-3">
          <GameIcon game={game} small />
          <div>
            <p className="font-(family-name:--font-landing) text-lg font-semibold text-white">
              {game.title}
            </p>
            <p className="text-xs font-medium text-[#fbe29b]">
              ★ Featured Game
            </p>
          </div>
        </div>
      </div>
      <div>
        <h4 className="mb-1 font-medium text-[#fbe29b]">About this game</h4>
        <p className="text-left">{details.description}</p>
      </div>
      <div className="border-l-3 border-[#c5b9ee] bg-white/3 px-4 py-3">
        <h4 className="mb-2.5 font-medium text-[#fbe29b]">How to Play</h4>
        <ol className="flex flex-col gap-1.5">
          {details.instructions.map((instruction, index) => (
            <li
              key={instruction}
              className="flex items-start gap-2.5 leading-5"
            >
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#fbe29b] text-[11px] font-bold text-[#141237]">
                {index + 1}
              </span>
              {instruction}
            </li>
          ))}
        </ol>
      </div>
      <div className="flex min-h-14 flex-wrap items-center gap-3 rounded-xl bg-white/4 px-4 py-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-[#fbe29b]">
          <Image
            src="/home/flappy-details/logo.png"
            width={887}
            height={521}
            alt=""
            className="h-auto w-8"
          />
        </span>
        <div>
          <p className="text-xs font-medium text-[#8377ac]">Made by</p>
          <p className="font-semibold text-[#ede9fe]">{game.creator === "Gamedev name" ? "GDG Game Dev Team" : game.creator}</p>
        </div>
      </div>
    </div>
  );
}

function GamesPanel({ games }: { games: readonly HomeGame[] }) {
  const [selectedGame, setSelectedGame] = useState<HomeGame | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const lastGame = useRef<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (selectedGame) headingRef.current?.focus({ preventScroll: true });
    else if (lastGame.current)
      triggerRefs.current.get(lastGame.current)?.focus({ preventScroll: true });
  }, [selectedGame]);

  function selectGame(game: HomeGame): void {
    lastGame.current = game.id;
    setSelectedGame(game);
  }

  const rowClass =
    "flex min-h-[92px] w-full items-center gap-3 rounded-xl border border-[#c5b9ee]/30 bg-linear-to-br from-white/9 to-white/3 px-4 py-3 shadow-[inset_0_0_15px_#c5b9ee15] sm:gap-5 lg:min-h-[clamp(6rem,8.88vw,8rem)] lg:px-6";

  return (
    <div
      className="relative flex min-h-0 w-full min-w-0 flex-col gap-5 rounded-xl border-[1.5px] border-[#c5b9ee] bg-[#0b092e]/50 p-4 sm:p-6 lg:min-h-[min(50vw,720px)] lg:px-[min(2.22vw,32px)] lg:py-[min(2.78vw,40px)]"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selectedGame) {
          event.preventDefault();
          setSelectedGame(null);
        }
      }}
      data-games-panel
    >
      <h3
        ref={headingRef}
        tabIndex={-1}
        className={`w-full shrink-0 text-center text-xl leading-7 font-semibold text-[#eeeaf7] drop-shadow-[0_0_5px_#5185cc] outline-none lg:text-[28px] ${selectedGame ? "px-8" : ""}`}
      >
        {selectedGame?.title ?? "Games List"}
      </h3>
      {selectedGame && (
        <button
          type="button"
          aria-label="Close game details"
          onClick={() => setSelectedGame(null)}
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-[#b6a1dc] text-[#141237] transition-colors hover:bg-[#c5b9ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbe29b]"
        >
          <Image
            src="/home/flappy-details/hugeicons-cancel01.svg"
            width={24}
            height={24}
            alt=""
          />
        </button>
      )}
      <div
        ref={scrollRef}
        className="min-h-0 w-full flex-1 pr-1"
        data-games-scroll
      >
        {selectedGame ? (
          <GameDetail game={selectedGame} />
        ) : (
          <ul className="flex w-full flex-col gap-3 lg:gap-5">
            {games.length === 0 && <li className="p-4 text-center text-[#c5b9ee]">No games published yet.</li>}
            {games.map((game) => (
              <li key={game.id}>
                {game.details ? (
                  <button
                    type="button"
                    ref={(element) => {
                      if (element) triggerRefs.current.set(game.id, element);
                      else triggerRefs.current.delete(game.id);
                    }}
                    onClick={() => selectGame(game)}
                    className={`${rowClass} transition-colors hover:border-[#b6a1dc]/35 hover:bg-white/6 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#fbe29b]`}
                    aria-label={`View ${game.title} details`}
                  >
                    <GameRowContent game={game} />
                  </button>
                ) : (
                  <div className={`${rowClass} opacity-65`}>
                    <GameRowContent game={game} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {selectedGame?.details?.playUrl && (
        <a
          href={selectedGame.details.playUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${homeButtonClass} min-h-11 w-full shrink-0`}
        >
          Play {selectedGame.title}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

export function GamesSection({ artwork, games = homeGames }: { artwork: ReactNode; games?: readonly HomeGame[] }) {
  return (
    <section
      id="games"
      aria-labelledby="games-title"
      className="relative isolate w-full overflow-hidden bg-[#141237] font-(family-name:--font-home-body) text-[#eeeaf7]"
      data-home-section="games"
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden select-none [container-type:size]"
        aria-hidden="true"
      >
        <div className="absolute top-1/2 left-1/2 h-[1024px] w-[1440px] -translate-1/2 scale-[max(calc(100cqw/1440px),calc(100cqh/1024px))]">
          {artwork}
        </div>
      </div>
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-6 px-5 py-14 sm:px-8 lg:min-h-[min(71.11vw,1024px)] lg:grid-cols-[.74fr_1fr] lg:items-start lg:gap-[5.5%] lg:pt-[min(7.77vw,112px)] lg:pr-[12.2%] lg:pb-24 lg:pl-[9.38%]">
        <div className="flex min-w-0 flex-col items-center lg:items-start lg:pt-[min(2.2vw,32px)]">
          <h2 id="games-title" className={figmaHeadingClass}>
            Games
          </h2>
          <p className="mt-3 max-w-[438px] text-center text-base leading-tight text-[#c5b9ee] lg:text-left lg:text-[clamp(1.15rem,1.67vw,1.5rem)]">
            Blast off into the cosmos. Compete solo or with friends in the games
            built by our very own community!
          </p>
          <Image
            src="/home/games/asset-haribot-in-trophy.svg"
            width={387.001}
            height={442.089}
            alt=""
            unoptimized
            className="mt-6 h-auto w-[min(42%,10rem)] max-w-full lg:mt-9 lg:w-[min(26.9vw,387px)]"
          />
        </div>
        <div className="flex min-h-0 w-full min-w-0 items-center">
          <GamesPanel games={games} />
        </div>
      </div>
    </section>
  );
}
