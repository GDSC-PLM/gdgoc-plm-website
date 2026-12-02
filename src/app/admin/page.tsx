import Link from "next/link";
import { AdminWorkspace } from "@/features/cms/admin-workspace";
import {
  ArrowRight, BookOpen, Bot, CalendarClock, CalendarDays, CircleHelp, Gamepad2,
  Newspaper, Orbit, Settings, ShieldCheck, Users,
} from "lucide-react";

import { editorAreas } from "@/features/cms/editor-fields";
import { editorButton, editorHeading, editorSubheading } from "@/features/cms/editor-style";
import { cmsAreaLabels, requireCmsAccess } from "@/features/cms/server/access";
import { signOut } from "./actions";

const areaIcons = {
  events: CalendarDays, blogs: Newspaper, board: Users, partners: Orbit,
  zines: BookOpen, haribots: Bot, faq: CircleHelp, games: Gamepad2, settings: Settings,
};

const tile = "group flex h-full min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm font-semibold transition-colors hover:border-primary/75 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fbe29b] sm:p-5";
const tileIcon = "size-10 shrink-0 rounded-xl bg-primary/12 p-2.5 text-primary";

export default async function AdminDashboard() {
  const { access } = await requireCmsAccess();
  const areas = editorAreas.filter((area) => access.full_admin || access.areas.includes(area));
  return (
    <AdminWorkspace access={access} current="dashboard"><div className="space-y-9">
      <header className="relative isolate flex flex-wrap items-end justify-between gap-5 overflow-hidden rounded-3xl border border-[#56456f] bg-[#1d1531] bg-[url('/home/board/bg-constellation.svg')] bg-[length:auto_155%] bg-right bg-no-repeat p-6 sm:p-9">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-[#181126] via-[#181126]/90 to-[#181126]/35" />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-primary">{access.full_admin ? "Full administrator" : "Contributor"}</p>
          <h1 className={editorHeading}>GDGoC PLM CMS</h1>
        </div>
        <form action={signOut}><button className={editorButton}>Sign out</button></form>
      </header>
      <section className="space-y-4">
        <h2 className={editorSubheading}>Content areas</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((area) => {
            const Icon = areaIcons[area];
            return <li key={area}>
              <Link className={tile} href={"/admin/content/" + area}>
                <Icon aria-hidden="true" className={tileIcon} />
                <span className="grow">{cmsAreaLabels[area]}</span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
              </Link>
            </li>
          })}
        </ul>
      </section>
      {access.full_admin && (
        <section className="space-y-4">
          <h2 className={editorSubheading}>Administration</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link className={tile} href="/admin/access"><ShieldCheck aria-hidden="true" className={tileIcon} />Manage administrator access</Link>
            <Link className={tile} href="/admin/schedule"><CalendarClock aria-hidden="true" className={tileIcon} />Scheduled publications</Link>
          </div>
        </section>
      )}
    </div></AdminWorkspace>
  );
}
