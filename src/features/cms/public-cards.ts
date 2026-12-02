import type { BoardGroup, BoardMember, HomeGame } from "@/app/_home/home-config";
import type { ContentEntry } from "@/content/public-content";
import { displayDate, mediaUse } from "./editor-fields";
import type { CmsDisplayCard, CmsJson } from "./server/schema";

function imageUrl(value: CmsJson): string {
  const image = mediaUse(value);
  return image ? "/api/cms/media/" + image.versionId : "";
}

function field(row: CmsDisplayCard, name: string): string {
  const value = row.presentation[name];
  return typeof value === "string" ? value : "";
}

export function storyCard(row: CmsDisplayCard): ContentEntry {
  return { slug: row.slug, title: row.title, description: row.summary ?? "", art: imageUrl(row.image),
    artAlt: mediaUse(row.image)?.alt, body: [], date: row.event_date ? displayDate(row.event_date) : undefined,
    venue: field(row, "venue") };
}

export function gameCard(row: CmsDisplayCard): HomeGame {
  return { id: row.id, title: row.title, description: row.summary ?? "", creator: field(row, "creator"),
    icon: imageUrl(row.presentation.icon) || imageUrl(row.image), iconClass: "inset-0 h-full w-full object-contain",
    details: { cover: imageUrl(row.image), coverWidth: 960, coverHeight: 540,
      description: field(row, "description"), instructions: field(row, "instructions").split(/\r?\n/).filter(Boolean),
      playUrl: field(row, "outboundUrl") } };
}

export function boardCards(rows: readonly CmsDisplayCard[]): Record<BoardGroup, BoardMember[]> {
  const members: Record<BoardGroup, BoardMember[]> = { executives: [], deputies: [] };
  for (const row of rows) {
    const group = field(row, "boardGroup") === "deputies" ? "deputies" : "executives";
    members[group].push({ id: row.id, name: row.title, href: "/team/" + row.slug, role: field(row, "role"), portrait: imageUrl(row.image),
      back: group === "executives" ? "/home/board/card-executive-unflipped.svg" : "" });
  }
  return members;
}

export function partnerCard(row: CmsDisplayCard) {
  return { id: row.id, name: row.title, logo: imageUrl(row.image) };
}
