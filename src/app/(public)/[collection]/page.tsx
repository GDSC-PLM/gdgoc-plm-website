import { notFound } from "next/navigation";
import { collectionQuery, PublicCollection, PublicUnavailable } from "@/features/cms/public-collection";
import { collections, isCollection } from "@/features/cms/public-routes";
import { collectionRows, collectionSource, deliverySettings } from "@/features/cms/server/public";
import { SampleCollection } from "@/features/cms/sample-collection";
import { ZinePlaceholder } from "@/app/_home/zine-section";
import { indexingEnabled, pageMetadata } from "@/lib/site-metadata";
import { siteConfig } from "@/lib/site-config";

type Props = PageProps<"/[collection]">;

export async function generateMetadata({ params, searchParams }: Props) {
  const { collection } = await params;
  if (!isCollection(collection)) notFound();
  const { filter, sort, page } = collectionQuery(collection, await searchParams);
  const mode = collectionSource(collection, await deliverySettings());
  const rows = mode === "cms" ? await collectionRows(collection, filter, sort, page) : [];
  const { title, description } = collections[collection];
  return {
    ...pageMetadata(title + " | " + siteConfig.name, "/" + collection, description),
    robots: { index: indexingEnabled && Boolean(rows?.length) && !filter && !sort && page === 1, follow: indexingEnabled },
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { collection } = await params;
  if (!isCollection(collection)) notFound();
  const query = collectionQuery(collection, await searchParams);
  const mode = collectionSource(collection, await deliverySettings());
  if (mode === "sample") return <SampleCollection collection={collection} />;
  if (mode === "unavailable") return <PublicUnavailable />;
  const rows = await collectionRows(collection, query.filter, query.sort, query.page);
  if (!rows) return <PublicUnavailable />;
  if (collection === "zines" && query.page === 1 && !rows.length) return <ZinePlaceholder />;
  return <PublicCollection collection={collection} query={query} rows={rows} />;
}
