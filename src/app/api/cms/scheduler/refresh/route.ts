import { randomUUID } from "node:crypto";
import { unstable_cache } from "next/cache";

import { cmsPublicCacheTag, invalidateCmsPublication } from "@/features/cms/server/content";
import { schedulerToken } from "@/features/cms/server/scheduler-auth";

// The runner acknowledges the database outbox only after observing a fresh tagged value.
const generation = unstable_cache(async () => randomUUID(), ["cms-refresh-generation"], { tags: [cmsPublicCacheTag] });

async function refresh(request: Request) {
  if (!schedulerToken(request, true)) return new Response(null, { status: 403 });

  const previous = await generation();
  if (request.method === "POST") invalidateCmsPublication();
  return Response.json({ generation: previous }, { headers: { "Cache-Control": "private, no-store" } });
}

export { refresh as GET, refresh as POST };
