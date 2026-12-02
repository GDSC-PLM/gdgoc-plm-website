import { PublicHome } from "@/features/cms/public-home";
import { deliverySettings } from "@/features/cms/server/public";
import { siteConfig } from "@/lib/site-config";
import { organizationSchema, pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata(siteConfig.title, "/");

export default async function HomePage() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
    }} />
    <PublicHome fields={await deliverySettings()} />
  </>;
}
