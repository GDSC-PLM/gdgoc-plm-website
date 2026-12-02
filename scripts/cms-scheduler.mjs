import { createHmac } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { runSchedulerPass } from "../src/features/cms/server/scheduler-pass.mjs";
import { loopbackHttp } from "../src/lib/local-http.mjs";

const api = process.env.CMS_SUPABASE_URL;
const secret = process.env.CMS_SUPABASE_SECRET_KEY;
const port = Number(process.env.CMS_SCHEDULER_APP_PORT ?? 3000);
if (!loopbackHttp(api) || !secret || !Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Check the local CMS Supabase configuration and application port.");
}
const args = process.argv.slice(2);
const once = args.length === 1 && args[0] === "--once";
if (args.length && !once) throw new Error("Use cms:scheduler with no arguments or --once.");
const refreshToken = createHmac("sha256", secret).update("cms-local-cache-refresh-v1").digest("hex");
do {
  try {
    await runSchedulerPass({ api, secret, origin: "http://127.0.0.1:" + port, refreshToken });
  } catch (error) {
    console.error(error.message);
    if (once) process.exitCode = 1;
  }
  if (once) break;
  await delay(5000);
} while (true);
