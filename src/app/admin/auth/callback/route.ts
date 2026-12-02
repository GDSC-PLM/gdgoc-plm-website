import { NextResponse } from "next/server";

import { cmsAppOrigin, cmsRequestClient } from "@/features/cms/server/client";

export async function GET(request: Request) {
  const origin = cmsAppOrigin();
  if (!origin) return new Response(null, {
    status: 307, headers: { Location: "/admin/login?status=unavailable", "Cache-Control": "private, no-store" },
  });
  const code = new URL(request.url).searchParams.get("code");
  const client = await cmsRequestClient(true);

  const go = (path: string): NextResponse => {
    return NextResponse.redirect(new URL(path, origin), {
      headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
    });
  };

  if (!code || !client) return go("/admin/login?status=denied");

  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) return go("/admin/login?status=denied");

  const accepted = await client.rpc("cms_accept_invitation");
  if (accepted.error || accepted.data !== true) {
    await client.auth.signOut({ scope: "local" });
    return go("/admin/login?status=denied");
  }
  return go("/admin");
}
