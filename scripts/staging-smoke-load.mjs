const base = process.env.STAGING_BASE_URL;
if (!base || !base.includes("homestaff-staging.blesmaswataa.workers.dev")) {
  throw new Error("Refusing to run traffic test: STAGING_BASE_URL must be the HomeStaff staging Worker URL.");
}

const routes = [
  "/", "/about", "/accommodation", "/auth", "/contact", "/deal-adviser", "/explore",
  "/home-services", "/how-it-works", "/jobs", "/list", "/marketplace", "/pricing",
  "/privacy", "/quote-builder", "/quote-compare", "/register", "/registration",
  "/rentals", "/request", "/search?q=maid", "/shortlist", "/terms", "/vacancy", "/workers",
  "/workers/14da0e7d-b5e0-4768-bb1e-cc5a99dfe496",
  "/workers/9d5e122d-5207-4afb-b0b0-e31c4fb6fc81",
  "/jobs/95efb02a-6c5f-4565-a194-43623b55f991",
  "/jobs/c46ac2bd-a11b-4d65-ac0d-3f28769bf382",
  "/vacancy/95efb02a-6c5f-4565-a194-43623b55f991",
  "/vacancy/c46ac2bd-a11b-4d65-ac0d-3f28769bf382",
];
const concurrency = 5;
const durationMs = 20_000;
const intervalMs = 1_000;
const samples = [];
const warmupSamples = [];
const failures = [];
const securityHeaderFailures = [];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const requiredSecurityHeaders = ["x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy"];

async function requestRoute(route, phase, target) {
  const started = performance.now();
  const response = await fetch(new URL(route, base), {
    redirect: "follow",
    signal: AbortSignal.timeout(10_000),
    headers: { "user-agent": "HomeStaff-Staging-SmokeTest/1.0" },
  });
  const sample = { route, status: response.status, ms: performance.now() - started, phase };
  for (const header of requiredSecurityHeaders) {
    if (!response.headers.get(header)) securityHeaderFailures.push({ route, phase, missing: header });
  }
  if (new URL(base).protocol === "https:" && !response.headers.get("strict-transport-security")) {
    securityHeaderFailures.push({ route, phase, missing: "strict-transport-security" });
  }
  await response.arrayBuffer();
  target.push(sample);
  if (!response.ok) failures.push({ phase, route, status: response.status });
}

async function virtualUser(user, deadline) {
  let index = user % routes.length;
  while (Date.now() < deadline) {
    const route = routes[index++ % routes.length];
    try {
      await requestRoute(route, "measured", samples);
    } catch (error) {
      failures.push({ phase: "measured", route, error: String(error) });
    }
    await sleep(intervalMs);
  }
}

const sortedValues = (items) => items.map((item) => item.ms).sort((a, b) => a - b);
const percentile = (sorted, p) => sorted.length
  ? Math.round(sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)])
  : null;
const summarize = (items) => {
  const sorted = sortedValues(items);
  return {
    requests: items.length,
    p50Ms: percentile(sorted, 0.50),
    p95Ms: percentile(sorted, 0.95),
    maxMs: sorted.length ? Math.round(sorted[sorted.length - 1]) : null,
    statusCounts: Object.fromEntries([...new Set(items.map((item) => item.status))].map((status) => [
      status, items.filter((item) => item.status === status).length,
    ])),
  };
};

// Warm each public route before the measured interval so cold-start latency is
// reported separately rather than distorting the steady-state p95.
for (let index = 0; index < routes.length; index += 4) {
  await Promise.all(routes.slice(index, index + 4).map(async (route) => {
    try {
      await requestRoute(route, "warmup", warmupSamples);
    } catch (error) {
      failures.push({ phase: "warmup", route, error: String(error) });
    }
  }));
}

async function probeWebhook(method, expectedStatus) {
  try {
    const response = await fetch(new URL("/api/uptimeio/webhook", base), {
      method,
      headers: method === "POST" ? { "content-type": "application/json" } : undefined,
      body: method === "POST" ? "{}" : undefined,
      signal: AbortSignal.timeout(10_000),
      redirect: "follow",
    });
    await response.arrayBuffer();
    if (response.status !== expectedStatus) {
      failures.push({ phase: "webhook-auth", method, expectedStatus, actualStatus: response.status });
    }
    for (const header of requiredSecurityHeaders) {
      if (!response.headers.get(header)) securityHeaderFailures.push({ route: "/api/uptimeio/webhook", phase: "webhook-auth", missing: header });
    }
    if (new URL(base).protocol === "https:" && !response.headers.get("strict-transport-security")) {
      securityHeaderFailures.push({ route: "/api/uptimeio/webhook", phase: "webhook-auth", missing: "strict-transport-security" });
    }
    return { method, status: response.status, expectedStatus };
  } catch (error) {
    failures.push({ phase: "webhook-auth", method, error: String(error) });
    return { method, error: String(error) };
  }
}

const webhookProbe = await Promise.all([
  probeWebhook("GET", 405),
  probeWebhook("POST", 401),
]);

const deadline = Date.now() + durationMs;
await Promise.all(Array.from({ length: concurrency }, (_, user) => virtualUser(user, deadline)));
const routeMetrics = routes.map((route) => ({
  route,
  ...summarize(samples.filter((sample) => sample.route === route)),
}));
const measured = summarize(samples);
const summary = {
  target: base,
  virtualUsers: concurrency,
  durationSeconds: durationMs / 1000,
  warmup: summarize(warmupSamples),
  ...measured,
  serverErrors5xx: samples.filter((sample) => sample.status >= 500).length,
  routeMetrics,
  failedRequests: failures.length,
  securityHeaderFailures,
  webhookProbe,
};
console.log(JSON.stringify(summary, null, 2));
if (samples.length === 0 || failures.length > 0 || securityHeaderFailures.length > 0 || summary.serverErrors5xx > 0 || webhookProbe.some((probe) => probe.status !== probe.expectedStatus) || (summary.p95Ms ?? Infinity) > 5_000) {
  console.error("Staging traffic test did not meet availability, security-header or latency checks.", { failures: failures.slice(0, 10), securityHeaderFailures: securityHeaderFailures.slice(0, 10) });
  process.exitCode = 1;
}
