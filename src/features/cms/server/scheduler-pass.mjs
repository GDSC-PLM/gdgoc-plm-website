import { setTimeout as delay } from "node:timers/promises";

/** Run one bounded pass. A cache acknowledgment requires a second HTTP request to observe invalidation.
 * @param {{api: string, secret: string, origin: string, refreshToken: string}} config
 * @returns {Promise<void>}
 */
export async function runSchedulerPass({ api, secret, origin, refreshToken }) {
  /** @param {string} name @param {Record<string, unknown>} args */
  async function rpc(name, args = {}) {
    const response = await fetch(api + "/rest/v1/rpc/" + name, {
      method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { apikey: secret, "Content-Type": "application/json" }, body: JSON.stringify(args),
    });
    if (!response.ok) throw new Error(name + " returned HTTP " + response.status);
    const body = await response.text();
    return body ? JSON.parse(body) : null;
  }

  /** @param {"POST" | "GET"} method @param {AbortSignal} signal */
  async function cacheGeneration(method, signal) {
    const response = await fetch(origin + "/api/cms/scheduler/refresh", {
      method, headers: { Authorization: "Bearer " + refreshToken }, redirect: "error",
      cache: "no-store", signal,
    });
    if (!response.ok) throw new Error("Cache refresh returned HTTP " + response.status);
    const { generation } = await response.json();
    if (typeof generation !== "string" || !generation) throw new Error("Invalid cache generation.");
    return generation;
  }

  async function confirmRefresh() {
    const signal = AbortSignal.timeout(10_000);
    // A cold generation can finish writing in the same millisecond that its tag expires.
    // Reapply invalidation once after that write has settled and require a changed value from GET.
    for (let attempt = 0; attempt < 2; attempt++) {
      const before = await cacheGeneration("POST", signal);
      for (const pause of [0, 100, 400]) {
        if (pause) await delay(pause, undefined, { signal });
        if (await cacheGeneration("GET", signal) !== before) return;
      }
    }
    throw new Error("Cache refresh is still pending.");
  }

  try {
    const deadline = Date.now() + 20_000;
    for (let index = 0; index < 25 && Date.now() < deadline; index++) {
      const job = await rpc("cms_run_due_job");
      if (!job) break;
      console.log(job.id, job.status);
    }
  } finally {
    try {
      const jobs = await rpc("cms_pending_refresh");
      if (jobs.length) {
        await confirmRefresh();
        await rpc("cms_ack_refresh", { p_jobs: jobs });
        console.log("Refreshed the publication cache for", jobs.length, "job(s).");
      }
    } catch (error) {
      throw new Error("Cache refresh pending: " + error.message, { cause: error });
    }
  }
}
