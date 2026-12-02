import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cmsAppOrigin } from "./client";

export function schedulerToken(request: Request, allowLocal: boolean): string | null {
  const origin = cmsAppOrigin();
  if (!origin || request.headers.get("host") !== new URL(origin).host) return null;
  const hosted = origin.startsWith("https:");
  const secret = hosted ? process.env.CMS_SCHEDULER_SECRET : process.env.CMS_SUPABASE_SECRET_KEY;
  if (!secret || (hosted ? secret.length < 32 : !allowLocal)) return null;
  const token = hosted ? secret : createHmac("sha256", secret).update("cms-local-cache-refresh-v1").digest("hex");
  const expected = createHash("sha256").update("Bearer " + token).digest();
  const given = createHash("sha256").update(request.headers.get("authorization") ?? "").digest();
  return timingSafeEqual(expected, given) ? token : null;
}
