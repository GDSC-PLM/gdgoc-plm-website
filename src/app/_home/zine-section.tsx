import Image from "next/image";
import Link from "next/link";

const titleClass = "font-(family-name:--font-landing) text-[clamp(2.4rem,4.66vw,4.1875rem)] leading-[1.13] font-bold tracking-[-0.025em] text-[#fff5da] drop-shadow-[0_0_8px_#a62d6c]";
const buttonClass = "inline-flex min-h-12 w-fit max-w-full items-center justify-center rounded-full bg-linear-to-b from-[#feedb7] to-[#eab494] px-10 py-3 font-(family-name:--font-landing) text-lg font-semibold text-[#121212] shadow-[0_0_22px_#edb36b80] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:min-h-16 sm:min-w-[260px] lg:min-h-[72px] lg:min-w-[301px] lg:text-2xl";

type SceneImage = { file: string; width: number; height: number; position: string };

const landingBackdrop: readonly SceneImage[] = [
  { file: "galaxy-right.svg", width: 499, height: 526, position: "right-0 top-0 w-[34.65%]" },
  { file: "galaxy-left.svg", width: 364, height: 635, position: "left-0 top-[22.6%] w-[25.28%]" },
  { file: "stars-upper.svg", width: 1437, height: 406, position: "left-[.24%] top-[4.45%] w-[99.8%]" },
  { file: "stars-left.svg", width: 126, height: 244, position: "left-[3.54%] top-[31.9%] w-[8.75%]" },
  { file: "stars-right.svg", width: 181, height: 134, position: "left-[56.52%] top-[38.08%] w-[12.57%]" },
  { file: "comet-small.svg", width: 71, height: 65, position: "left-[8.5%] top-[21.75%] w-[4.93%]" },
  { file: "comet.svg", width: 128, height: 118, position: "left-[68.6%] top-[41.29%] w-[8.88%]" },
  { file: "comet-mid.svg", width: 95, height: 88, position: "left-[75.5%] top-[41%] w-[6.6%]" },
  { file: "clouds-right.svg", width: 656, height: 383, position: "right-0 top-[39.85%] w-[45.55%]" },
  { file: "clouds-left.svg", width: 448, height: 274, position: "left-0 top-[44.26%] w-[31.11%]" },
  { file: "yellow-shadow.svg", width: 1012, height: 354, position: "right-0 top-[62%] w-[70.28%]" },
  { file: "sun.svg", width: 909, height: 572, position: "bottom-0 left-[17.5%] w-[63.12%]" },
  { file: "mountains.svg", width: 1440, height: 333, position: "bottom-0 left-0 w-full" },
];

const twilightBackdrop: readonly SceneImage[] = [
  { file: "twilight-cloud-left.svg", width: 278, height: 182, position: "top-[2.64%] left-0 w-[19.3%]" },
  { file: "twilight-cloud-right.svg", width: 214, height: 139, position: "top-[11.13%] right-0 w-[14.86%]" },
  { file: "twilight-mountains.svg", width: 1440, height: 467, position: "bottom-0 left-0 w-full" },
];

function SceneBackdrop({ layers }: { layers: readonly SceneImage[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {layers.map(({ file, width, height, position }) => (
        <Image key={file} src={`/home/zine/${file}`} width={width} height={height} alt="" sizes={`${Math.ceil(width / 14.4)}vw`} className={`absolute h-auto select-none ${position}`} />
      ))}
    </div>
  );
}

function ZineStatus({ available }: { available: boolean }) {
  return (
    <p className="flex items-center gap-2 text-xs font-bold tracking-[.14em] text-[#feedb7] uppercase sm:text-sm">
      <span className="relative size-4 shrink-0" aria-hidden="true"><Image src="/home/zine/status-star.svg" alt="" width={25.9714} height={25.3173} unoptimized className="absolute -top-[5.3px] -left-[5px] max-w-none" /></span>
      {available ? "Now available" : "Coming soon"}
    </p>
  );
}

export function ZineSection({ available }: { available: boolean }) {
  return (
    <section id="zine" aria-labelledby="zine-heading" className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#141237_0%,#0e0731_24%,#361b50_44%,#6c2d64_76%,#a64275_84%,#d77574_91%,#feedb7_98%)] font-(family-name:--font-home-body) text-[#f5f3fa] sm:bg-[linear-gradient(180deg,#141237_0%,#0e0731_23.56%,#361b50_39.64%,#6c2d64_56.41%,#b2477e_70.19%,#d77574_83.17%,#feedb7_97.23%)]">
      <SceneBackdrop layers={landingBackdrop} />
      <div className="mx-auto grid w-full max-w-[1440px] content-center justify-items-center px-6 pt-12 pb-20 sm:grid-cols-[1.3fr_1fr] sm:items-center sm:px-[8%] lg:min-h-[86.2vw] lg:px-[8.8%] lg:py-0">
        <Image src="/home/zine/falling-mascots.svg" alt="" width={700} height={1000} unoptimized className="w-[min(75vw,24rem)] sm:w-full lg:w-[48.6vw] lg:max-w-[700px] lg:translate-x-[9.5%] lg:translate-y-[5.4%]" />
        <figure className="relative mt-2 max-w-[480px] text-center sm:mt-0 lg:-translate-x-[min(4vw,58px)] lg:translate-y-[min(2.2vw,32px)]">
          <blockquote className="font-(family-name:--font-landing) text-[clamp(1.55rem,2.77vw,2.5rem)] leading-[1.2] font-semibold text-[#fff5d3] drop-shadow-[0_0_5px_#6279bd]">“Helping students bridge the gap between theory and practice”</blockquote>
          <figcaption className="mt-4 font-(family-name:--font-landing) text-[clamp(1rem,1.95vw,1.75rem)] font-medium text-[#edc85c]">- The GDGoC PLM Team</figcaption>
        </figure>
      </div>
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-2 px-6 pb-[max(8rem,20vw)] sm:grid-cols-[.8fr_1fr] sm:gap-[2%] sm:px-[8.6%] lg:pt-[8.8vw] lg:pb-[18.2vw]">
        <Image src="/home/zine/closed-book.svg" width={506} height={520} alt="The Zine by Google Developer Groups on Campus PLM" unoptimized className="mx-auto w-full max-w-[506px]" />
        <div className="min-w-0">
          <ZineStatus available={available} />
          <h2 id="zine-heading" className={`mt-3 ${titleClass}`}>Check out our zine</h2>
          <p className="mt-3 max-w-[580px] text-[clamp(1rem,1.4vw,1.25rem)] leading-snug font-semibold">Flip through the pages of our latest issues to discover the heart of our community</p>
          <ul className="mt-4 flex max-w-fit flex-wrap gap-2 border-t border-[#feedb7]/70 pt-4">
            {["Member Stories", "Tech Deep Dives", "Student Culture"].map((topic) => <li key={topic} className="rounded-full bg-[#81405f]/85 px-4 py-2 text-sm font-semibold text-[#ffe5ef] lg:px-6 lg:text-base">{topic}</li>)}
          </ul>
          <Link href="/zines" className={`mt-5 ${buttonClass}`}>View the Zine</Link>
        </div>
      </div>
    </section>
  );
}

export function ZinePlaceholder() {
  return (
    <section aria-labelledby="twilight-heading" className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#141237_0%,#0e0731_24%,#361b50_47%,#6c2d64_70%,#a64275_80%,#d77574_87%,#feedb7_97%)] font-(family-name:--font-home-body) text-[#f5f3fa] sm:bg-[linear-gradient(180deg,#141237_0%,#0e0731_20.83%,#361b50_35.06%,#6c2d64_44.43%,#b2477e_54.4%,#d77574_64.38%,#feedb7_83.92%)]">
      <SceneBackdrop layers={twilightBackdrop} />
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-6 px-6 pt-12 pb-[max(7rem,15vw)] sm:min-h-[71.11vw] sm:grid-cols-[.84fr_1fr] sm:gap-[4.2%] sm:px-[7%] sm:pt-[9%] sm:pb-[13%]">
        <Image src="/home/zine/open-book.svg" width={529} height={642} alt="" unoptimized className="mx-auto w-[min(70vw,23rem)] sm:ml-0 sm:w-full sm:max-w-[529px] lg:translate-y-[min(1.2vw,17px)]" />
        <div className="lg:-translate-x-1 lg:-translate-y-[min(2.1vw,30px)]">
          <ZineStatus available={false} />
          <h1 id="twilight-heading" className={`mt-3 max-w-[629px] ${titleClass} lg:leading-[1.25]`}>We are still drafting this in the twilight</h1>
          <p className="mt-4 max-w-[640px] text-[clamp(1rem,1.4vw,1.25rem)] leading-snug font-semibold">We are currently binding the stories of GDGoC PLM together. Come back soon to read what our community has been building</p>
          <Link href="/" className={`mt-5 ${buttonClass}`}>Return to Home</Link>
        </div>
      </div>
    </section>
  );
}
