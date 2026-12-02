import { PublicContact } from "@/features/cms/public-contact";
import { publicSettings } from "@/features/cms/server/public";
import { siteSettings } from "@/features/cms/site-settings";
import { indexingEnabled, pageMetadata } from "@/lib/site-metadata";

export async function generateMetadata() {
  const fields = await publicSettings();
  return { ...pageMetadata("Contact | GDGoC PLM", "/contact"),
    robots: { index: indexingEnabled && Boolean(fields.contactEmail || fields.contactText), follow: indexingEnabled } };
}

export default async function ContactPage() {
  return <PublicContact settings={siteSettings(await publicSettings())} />;
}
