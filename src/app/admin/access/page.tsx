import Link from "next/link";
import { AdminWorkspace } from "@/features/cms/admin-workspace";
import { editorBadge, editorButton, editorHeading, editorInput, editorLink, editorNotice, editorPanel, editorPrimary, editorSubheading } from "@/features/cms/editor-style";

import { cmsAreaLabels, requireCmsAccess } from "@/features/cms/server/access";
import { cmsAreas } from "@/features/cms/server/schema";
import { manageCmsAccess } from "../actions";

const notices: Record<string, string> = {
  saved: "Access updated.",
  invalid: "Enter a valid email, role, editing areas and expiry.",
  failed: "The change was rejected. Check the account state and activate a replacement before revoking the last full administrator.",
};

export default async function AdminAccess({ searchParams }: PageProps<"/admin/access">) {
  const { client, access } = await requireCmsAccess("publish");
  const { data, error } = await client.rpc("cms_list_access");
  const { status } = await searchParams;
  const notice = typeof status === "string" && Object.hasOwn(notices, status) ? notices[status] : null;
  const displayTime = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila",
  });

  return (
    <AdminWorkspace access={access} current="access"><div className="space-y-6">
      <Link className={editorLink} href="/admin">CMS dashboard</Link>
      <h1 className={editorHeading}>Administrator access</h1>
      {notice && <p role="status" className={editorNotice}>{notice}</p>}
      <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_1fr]">
      <form action={manageCmsAccess} className={editorPanel + " grid gap-5"}>
        <h2 className={editorSubheading}>Invite an administrator or change permissions</h2>
        <label className="grid gap-1">
          Google email address
          <input className={editorInput} name="email" type="email" required maxLength={254} />
        </label>
        <label className="grid gap-1">
          Role
          <select className={editorInput} name="role">
            <option value="contributor">Contributor</option>
            <option value="full">Full administrator</option>
          </select>
        </label>
        <fieldset className="grid min-w-0 gap-x-3 gap-y-1 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-semibold">Editing areas for contributors</legend>
          {cmsAreas.filter((area) => area !== "settings").map((area) => (
            <label className="flex min-h-11 items-center gap-2 text-sm" key={area}>
              <input className="size-4 shrink-0 accent-primary" type="checkbox" name="areas" value={area} />{cmsAreaLabels[area]}
            </label>
          ))}
        </fieldset>
        <label className="grid gap-1">
          Invitation expires in days
          <input className={editorInput} name="days" type="number" required min={1} max={30} defaultValue={7} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button name="operation" value="invite" className={editorPrimary}>
            Save invitation
          </button>
          <button name="operation" value="update_permissions" className={editorButton}>
            Update active account permissions
          </button>
        </div>
      </form>

      <section className={editorPanel + " space-y-4"}>
        <h2 className={editorSubheading}>Invitations and accounts</h2>
        {error && <p role="status" className={editorNotice}>Access records are temporarily unavailable.</p>}
        {data?.length === 0 && <p className="text-sm text-[#c9bddc]">No invitations or accounts to display.</p>}
        <ul className="divide-y divide-border">
          {data?.map((row) => {
            const pending = row.pending;
            const active = row.accepted_at && !row.revoked_at;
            return (
              <li className="space-y-2 py-4 first:pt-0 last:pb-0" key={row.email}>
                <p className="break-all font-semibold">{row.email}</p>
                <p className="text-sm text-[#c9bddc]">{row.full_admin ? "Full administrator" : row.areas.map((area) => cmsAreaLabels[area]).join(", ")}</p>
                <p className={editorBadge}>
                  {active ? "Active" : row.revoked_at ? "Revoked" : pending
                    ? "Pending until " + displayTime.format(new Date(row.expires_at)) + " Manila time"
                    : "Expired or cancelled"}
                </p>
                {(pending || active) && (
                  <details>
                    <summary className="cursor-pointer py-1 text-sm font-semibold text-destructive underline underline-offset-4">{active ? "Revoke access" : "Cancel invitation"}</summary>
                    <form className="mt-2" action={manageCmsAccess}>
                      <input type="hidden" name="email" value={row.email} />
                      <button className={editorButton} name="operation" value={active ? "revoke" : "cancel_invitation"}>
                        {active ? "Confirm revocation" : "Confirm cancellation"}
                      </button>
                    </form>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      </div>
    </div></AdminWorkspace>
  );
}
