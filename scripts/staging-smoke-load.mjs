const base = process.env.STAGING_BASE_URL;
if (!base || !base.includes("homestaff-staging.blesmaswataa.workers.dev")) {
  throw new Error("Refusing to run traffic test: STAGING_BASE_URL must be the HomeStaff staging Worker URL.");
}

const routes = ["/", "/workers", "/jobs", "/rentals", "/accommodation", "/marketplace", "/home-services", "/search?q=maid"];
const concurrency = 5;
const durationMs = 20_000;
const intervalMs = 1_000;
const deadline = Date.now() + durationMs;
const samples = [];
const failures = [];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function virtualUser(user) {
  let index = user % routes.length;
  while (Date.now() < deadline) {
    const route = routes[index++ % routes.length];
    const started = performance.now();
    try {
      const response = await fetch(new URL(route, base), {
        redirect: "follow",
        signal: AbortSignal.timeout(10_000),
        headers: { "user-agent": "HomeStaff-Staging-SmokeTest/1.0" },
      });
      const elapsed = performance.now() - started;
      samples.push({ route, status: response.status, ms: elapsed });
      await response.arrayBuffer();
      if (!response.ok) failures.push({ route, status: response.status });
    } catch (error) {
      failures.push({ route, error: String(error) });
    }
    await sleep(intervalMs);
  }
}

await Promise.all(Array.from({ length: concurrency }, (_, user) => virtualUser(user)));
const sorted = samples.map((sample) => sample.ms).sort((a, b) => a - b);
const percentile = (p) => sorted.length ? Math.round(sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)]) : null;
const summary = {
  target: base,
  virtualUsers: concurrency,
  durationSeconds: durationMs / 1000,
  requests: samples.length,
  failedRequests: failures.length,
  serverErrors5xx: samples.filter((sample) => sample.status >= 500).length,
  p50Ms: percentile(0.50),
  p95Ms: percentile(0.95),
  maxMs: sorted.length ? Math.round(sorted[sorted.length - 1]) : null,
  statusCounts: Object.fromEntries([...new Set(samples.map((sample) => sample.status))].map((status) => [status, samples.filter((sample) => sample.status === status).length])),
};
console.log(JSON.stringify(summary, null, 2));
if (samples.length === 0 || failures.length > 0 || summary.serverErrors5xx > 0 || (summary.p95Ms ?? Infinity) > 5_000) {
  console.error("Staging traffic test did not meet the basic availability/latency threshold.", failures.slice(0, 10));
  process.exitCode = 1;
}
