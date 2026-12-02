import { notFound, permanentRedirect } from "next/navigation";
import { mediaUse } from "@/features/cms/editor-fields";
import { PublicArticle } from "@/features/cms/public-article";
import { PublicUnavailable } from "@/features/cms/public-collection";
import { isCollection, publicPath } from "@/features/cms/public-routes";
import { collectionSource, deliverySettings, publicArticle } from "@/features/cms/server/public";
import { sampleStories } from "@/features/cms/sample-collection";
import { ContentDetail } from "@/components/shared/destination";
import { siteConfig } from "@/lib/site-config";
import { indexingEnabled, pageMetadata } from "@/lib/site-metadata";

type Props = PageProps<"/[collection]/[slug]">;

async function resolve(params: Props["params"]) {
  const { collection, slug } = await params;
  if (!isCollection(collection)) notFound();
  const settings = await deliverySettings();
  const mode = collectionSource(collection, settings);
  if (mode === "sample") {
    if (collection !== "events" && collection !== "projects" && collection !== "blogs") notFound();
    const entry = sampleStories[collection].find(item => item.slug === slug);
    if (!entry) notFound();
    return { collection, slug, result: { state: "sample", entry, kind: collection } } as const;
  }
  if (mode === "unavailable") return { collection, slug, result: { state: "unavailable" } } as const;
  if (!process.env.CMS_SUPABASE_PUBLISHABLE_KEY) notFound();
  const result = await publicArticle(collection, slug);
  if (result.state === "missing") notFound();
  if (result.state === "redirect") {
    if (!isCollection(result.current.collection) || collectionSource(result.current.collection, settings) !== "cms") notFound();
    permanentRedirect(publicPath(result.current));
  }
  return { collection, slug, result };
}

export async function generateMetadata({ params }: Props) {
  const { collection, slug, result } = await resolve(params);
  if (result.state === "sample") return {
    ...pageMetadata(result.entry.title, publicPath({ collection, slug })), robots: { index: false, follow: true },
  };
  if (result.state !== "published") return { title: "Content temporarily unavailable", robots: { index: false, follow: false } };
  const { title, fields } = result.snapshot;
  const field = (key: string) => typeof fields[key] === "string" ? fields[key] : "";
  const description = field("metaDescription") || [field("description"), field("body"), field("bio"), field("answer")]
    .find(Boolean)?.replace(/[#*_~`]/g, "").replace(/\s+/g, " ").slice(0, 170) || title;
  const metadata = pageMetadata((field("metaTitle") || title) + " | " + siteConfig.name, publicPath({ collection, slug }), description);
  const image = mediaUse(fields.socialImage ?? fields.cover ?? fields.photo ?? fields.logo ?? null);
  if (image) {
    const sharingImage = { url: new URL("/api/cms/media/" + image.versionId, siteConfig.url).href, alt: image.alt };
    return { ...metadata, robots: { index: indexingEnabled, follow: indexingEnabled },
      openGraph: { ...metadata.openGraph, images: [sharingImage] }, twitter: { ...metadata.twitter, images: [sharingImage] } };
  }
  return { ...metadata, robots: { index: indexingEnabled, follow: indexingEnabled } };
}

export default async function DetailPage({ params }: Props) {
  const { collection, result } = await resolve(params);
  if (result.state === "sample") return <ContentDetail entry={result.entry} kind={result.kind} />;
  if (result.state !== "published") return <PublicUnavailable />;
  return <PublicArticle collection={collection} snapshot={result.snapshot} />;
}
