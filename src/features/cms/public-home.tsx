import Link from "next/link";
import { HomeHero, AvpSection, AboutSection, FeaturedEvents, LatestBlogs } from "@/app/_home/introduction-sections";
import { ExecutiveBoardSection } from "@/app/_home/executive-board-section";
import { BoardArtwork, BoardFrame, GamesArtwork, PartnerOrbitArtwork, PartnersArtwork } from "@/app/_home/home-artwork";
import { GamesSection } from "@/app/_home/games-section";
import { PartnersSection } from "@/app/_home/partners-section";
import { ZineSection } from "@/app/_home/zine-section";
import { PublicShell } from "@/components/shared/public-shell";
import { boardCards, gameCard, partnerCard, storyCard } from "./public-cards";
import { collections, isCollection, publicPath, type Collection } from "./public-routes";
import { collectionRows, collectionSource, publicFeatured } from "./server/public";
import type { CmsSnapshot } from "./server/schema";
import { siteSettings } from "./site-settings";

function SectionUnavailable({ collection }: { collection: Collection }) {
  return <section className="mx-auto max-w-4xl px-6 py-12">
    <h2 className="text-2xl font-semibold">{collections[collection].title}</h2>
    <p className="mt-2">Content temporarily unavailable. Try reloading in a moment.</p>
  </section>;
}

export async function PublicHome({ fields, preview }: { fields: CmsSnapshot["fields"] | null; preview?: boolean }) {
  const settings = siteSettings(fields ?? {});
  async function load(collection: Collection) {
    const source = collectionSource(collection, fields);
    if (source === "sample") return undefined;
    if (source === "unavailable") return null;
    return (await collectionRows(collection))?.slice(0, 12) ?? null;
  }

  const [events, blogs, games, board, partners, zines, featured] = await Promise.all([
    load("events"), load("blogs"), load("games"), load("team"), load("partners"), load("zines"),
    publicFeatured(fields?.homeFeatured),
  ]);
  const livePartners = partners?.map(partnerCard);
  const links = featured.filter(item => isCollection(item.collection) && collectionSource(item.collection, fields) === "cms");
  const content = <>
    <HomeHero settings={settings} />
    <AvpSection />
    <AboutSection />
    {events === null ? <SectionUnavailable collection="events" /> : <FeaturedEvents entries={events?.slice(0, 3).map(storyCard)} />}
    {blogs === null ? <SectionUnavailable collection="blogs" /> : <LatestBlogs entries={blogs?.slice(0, 3).map(storyCard)} />}
    {links.length > 0 && <section className="mx-auto max-w-6xl space-y-5 px-6 py-12">
      <h2 className="text-2xl font-semibold">Featured content</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{links.map(item => <li key={item.id}>
        <Link prefetch={false} href={publicPath(item)} className="block rounded-xl border border-white/15 p-4 underline">{item.title}</Link>
      </li>)}</ul>
    </section>}
    {games === null ? <SectionUnavailable collection="games" /> : <GamesSection games={games?.map(gameCard)} artwork={<GamesArtwork />} />}
    {board === null ? <SectionUnavailable collection="team" /> :
      <ExecutiveBoardSection members={board && boardCards(board)} artwork={<BoardArtwork />} frame={<BoardFrame />} />}
    {partners === null ? <SectionUnavailable collection="partners" /> :
      <PartnersSection partners={livePartners} artwork={<PartnersArtwork />} orbitArtwork={<PartnerOrbitArtwork partners={livePartners} />} />}
    {zines === null ? <SectionUnavailable collection="zines" /> : <ZineSection available={Boolean(zines?.length)} />}
  </>;
  return preview ? <PublicShell preview settings={settings}>{content}</PublicShell> : content;
}
