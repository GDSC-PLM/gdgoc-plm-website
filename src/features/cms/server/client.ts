import "server-only";

import { createServerClient, type CookieOptions, type SetAllCookies } from "@supabase/ssr";
import { cookies } from "next/headers";
import { loopbackHttp } from "@/lib/local-http.mjs";
import type { CmsDatabase } from "./schema";

export const cmsCookieName = "gdgoc-cms-auth";

function configuredOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.protocol === "https:" || loopbackHttp(url.origin) ? url.origin : null;
  } catch {
    return null;
  }
}

export function cmsAppOrigin(): string | null {
  const localDefault = process.env.VERCEL_ENV ? undefined : "http://127.0.0.1:3000";
  return configuredOrigin(process.env.CMS_APP_ORIGIN ?? localDefault);
}

export function cmsSupabaseConfig() {
  const url = configuredOrigin(process.env.CMS_SUPABASE_URL);
  const origin = cmsAppOrigin();
  const key = process.env.CMS_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !origin || !key || url.startsWith("https:") !== origin.startsWith("https:")) return null;
  return { url, origin, key };
}

type RequestCookies = { getAll(): { name: string; value: string }[] };

export function createCmsClient(store: RequestCookies, setAll?: SetAllCookies) {
  const config = cmsSupabaseConfig();
  if (!config) return null;

  const cookieOptions: CookieOptions = {
    path: "/admin",
    httpOnly: true,
    sameSite: "lax",
    secure: config.origin.startsWith("https:"),
  };
  return createServerClient<CmsDatabase>(config.url, config.key, {
    cookieOptions: { ...cookieOptions, name: cmsCookieName },
    cookies: { getAll: () => store.getAll(), setAll: setAll ?? (() => {}) },
    db: { retry: false, timeout: 5_000 },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export async function cmsRequestClient(writable = false) {
  const store = await cookies();
  return createCmsClient(store, writable
    ? (values) => values.forEach(({ name, value, options }) => store.set(name, value, options))
    : undefined);
}
