import type { ReactNode } from "react";
import { PublicShell } from "@/components/shared/public-shell";
import { publicSettings } from "@/features/cms/server/public";
import { siteSettings } from "@/features/cms/site-settings";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  return <PublicShell settings={siteSettings(await publicSettings())}>{children}</PublicShell>;
}
