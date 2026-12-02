import type { ReactNode } from "react";
import { ChevronDown, Menu } from "lucide-react";
import { cmsAreaLabels } from "./server/access";
import { cmsAreas, type CmsAccess, type CmsArea } from "./server/schema";

type Destination = "dashboard" | "access" | "schedule" | CmsArea;

export function AdminWorkspace({ access, current, detail = false, children }: {
  access: CmsAccess; current: Destination; detail?: boolean; children: ReactNode;
}) {
  function navLink(id: Destination, href: string, label: string) {
    return <a key={id} href={href} aria-current={current === id ? (detail ? "location" : "page") : undefined}
      className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#c9bddc] hover:bg-muted hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbe29b] aria-[current]:bg-[#332746] aria-[current]:text-[#efe0ff]">
      {label}
    </a>;
  }
  const navigation = <nav aria-label="CMS workspace" className="space-y-4">
    {navLink("dashboard", "/admin", "Dashboard")}
    <div className="border-t border-border pt-4">
      <p className="mb-2 px-3 text-xs font-semibold text-primary">Content areas</p>
      {cmsAreas.filter(area => access.full_admin || access.areas.includes(area)).map(area =>
        navLink(area, "/admin/content/" + area, cmsAreaLabels[area]))}
    </div>
    {access.full_admin && <div className="border-t border-border pt-4">
      <p className="mb-2 px-3 text-xs font-semibold text-primary">Administration</p>
      {navLink("schedule", "/admin/schedule", "Scheduled publications")}
      {navLink("access", "/admin/access", "Administrator access")}
    </div>}
  </nav>;
  return <div className="mx-auto grid max-w-[90rem] items-start gap-5 px-4 py-5 sm:px-8 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8 lg:py-8">
    <details className="group rounded-2xl border border-border bg-card lg:hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#fbe29b] [&::-webkit-details-marker]:hidden">
        <Menu className="size-4 text-primary" aria-hidden="true" />Workspace menu
        <ChevronDown className="ml-auto size-4 text-primary group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-border p-3">{navigation}</div>
    </details>
    <aside className="sticky top-5 hidden max-h-[calc(100dvh_-_2.5rem)] overflow-y-auto rounded-3xl border border-border bg-card p-3 lg:block">{navigation}</aside>
    <main className="min-w-0">{children}</main>
  </div>;
}
