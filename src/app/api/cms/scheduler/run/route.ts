import { cmsSupabaseConfig } from "@/features/cms/server/client";
import { cleanStagedUploads } from "@/features/cms/server/media";
import { schedulerToken } from "@/features/cms/server/scheduler-auth";
import { runSchedulerPass } from "@/features/cms/server/scheduler-pass.mjs";

export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  const refreshToken = schedulerToken(request, false);
  if (!refreshToken) return new Response(null, { status: 403 });
  const config = cmsSupabaseConfig();
  const secret = process.env.CMS_SUPABASE_SECRET_KEY;
  if (!config || !secret) return new Response(null, { status: 503 });
  try {
    await runSchedulerPass({ api: config.url, origin: config.origin, secret, refreshToken });
    await cleanStagedUploads();
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("CMS scheduler pass failed.", error instanceof Error ? error.message : "Unknown error");
    return new Response(null, { status: 503 });
  }
}
