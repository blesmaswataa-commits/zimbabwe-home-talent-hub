import "./lib/error-capture";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

type DoctorEnv = {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  HOMESTAFF_PUBLIC_URL?: string;
  UPTIMEIO_WEBHOOK_TOKEN?: string;
};

type ScheduledController = { cron: string; scheduledTime: number };
type ScheduledContext = { waitUntil(promise: Promise<unknown>): void };

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function withSecurityHeaders(response: Response, request: Request): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  headers.set("X-Permitted-Cross-Domain-Policies", "none");
  if (new URL(request.url).protocol === "https:") {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  const body = [204, 205, 304].includes(response.status) ? null : response.body;
  return new Response(body, { status: response.status, statusText: response.statusText, headers });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload["message"] === "HTTPError";
  } catch {
    return false;
  }
}

async function doctorFetch(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(12000), cache: "no-store" });
}

async function runScheduledSiteDoctor(controller: ScheduledController, env: DoctorEnv): Promise<void> {
  const supabaseUrl = env.SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error("HomeStaff scheduled Site Doctor is missing Supabase server bindings.");
    return;
  }

  const base = supabaseUrl.replace(/\/$/, "");
  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const failures: string[] = [];
  const publicUrl = env.HOMESTAFF_PUBLIC_URL || "https://homestaff-staging.blesmaswataa.workers.dev";

  const checks = [
    { name: "Website", run: () => doctorFetch(publicUrl) },
    ...["workers", "job_posts", "boost_payments", "interview_requests", "inbox", "messages", "user_notifications", "service_listings"].map((table) => ({
      name: "Database: " + table,
      run: () => doctorFetch(`${base}/rest/v1/${table}?select=id&limit=1`, { headers }),
    })),
  ];

  await Promise.all(checks.map(async (check) => {
    let lastFailure = "unknown failure";
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await check.run();
        if (response.ok) return;
        lastFailure = `HTTP ${response.status}`;
      } catch (cause) {
        lastFailure = cause instanceof Error ? cause.message : String(cause);
      }
    }
    failures.push(`${check.name} failed twice; last result: ${lastFailure.slice(0, 160)}.`);
  }));

  const logUrl = `${base}/rest/v1/homestaff_ai_operations_log?select=severity,recommendation,created_at&operation_type=eq.scheduled_site_doctor&entity_type=eq.system&order=created_at.desc&limit=1`;
  let previous: { severity: string; recommendation: string; created_at: string } | undefined;
  try {
    const response = await doctorFetch(logUrl, { headers });
    if (response.ok) previous = (await response.json() as typeof previous[])[0];
  } catch (error) {
    console.error("HomeStaff Site Doctor could not read its previous run state.", error);
    return;
  }

  const now = Date.now();
  const previousAge = previous ? now - new Date(previous.created_at).getTime() : Number.POSITIVE_INFINITY;
  const isIncident = failures.length > 0;
  const shouldRecord = isIncident
    ? previous?.severity !== "high" || previousAge > 30 * 60 * 1000
    : previous?.severity === "high" && previousAge < 24 * 60 * 60 * 1000;
  if (!shouldRecord) return;

  const runId = crypto.randomUUID();
  const recommendation = isIncident
    ? "Admin investigation required. The Site Doctor retried each failed check once; persistent faults need a human or code-level repair."
    : "The Site Doctor verified that the website and core database services recovered after the previous incident.";
  const reasons = isIncident
    ? failures
    : ["All scheduled website and database checks passed after a previously recorded incident."];
  const auditResponse = await doctorFetch(`${base}/rest/v1/homestaff_ai_operations_log`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({
      run_id: runId,
      actor_id: null,
      operation_type: "scheduled_site_doctor",
      entity_type: "system",
      entity_id: null,
      severity: isIncident ? "high" : "info",
      recommendation,
      reasons,
      action_taken: "none",
    }),
  });
  if (!auditResponse.ok) {
    console.error("HomeStaff Site Doctor could not save its audit record.", auditResponse.status);
    return;
  }

  // Create in-app alerts for every administrator, without exposing customer data.
  if (isIncident) {
    try {
      const adminsResponse = await doctorFetch(`${base}/rest/v1/user_roles?select=user_id&role=eq.admin`, { headers });
      if (!adminsResponse.ok) return;
      const admins = await adminsResponse.json() as Array<{ user_id: string }>;
      if (!admins.length) return;
      const notificationRows = admins.map((admin) => ({
        recipient_id: admin.user_id,
        actor_id: null,
        kind: "system",
        title: "HomeStaff site issue detected",
        body: `${failures.length} site health check(s) remain unhealthy after automatic retry. Open the admin dashboard to review the incident.`,
        link: "/admin",
        related_type: "system",
        related_id: null,
      }));
      const notificationResponse = await doctorFetch(`${base}/rest/v1/user_notifications`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(notificationRows),
      });
      if (!notificationResponse.ok) console.error("HomeStaff Site Doctor could not create admin alerts.", notificationResponse.status);
    } catch (error) {
      console.error("HomeStaff Site Doctor admin alert failed.", error);
    }
  }
  console.log("HomeStaff scheduled Site Doctor completed.", {
    cron: controller.cron,
    status: isIncident ? "incident" : "recovered",
    failureCount: failures.length,
  });
}

async function deterministicEventUuid(eventId: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("uptimeio:" + eventId)));
  digest[6] = ((digest[6] ?? 0) & 0x0f) | 0x50;
  digest[8] = ((digest[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(digest.slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function constantTimeTextEqual(left: string, right: string): boolean {
  const a = new TextEncoder().encode(left);
  const b = new TextEncoder().encode(right);
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= (a[index] ?? 0) ^ (b[index] ?? 0);
  return difference === 0;
}

async function handleUptimeIoWebhook(request: Request, env?: DoctorEnv): Promise<Response> {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  const expectedToken = env?.UPTIMEIO_WEBHOOK_TOKEN;
  const authorization = request.headers.get("Authorization") ?? "";
  if (!expectedToken || !constantTimeTextEqual(authorization, `Bearer ${expectedToken}`)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const contentType = request.headers.get("Content-Type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) return new Response("Expected application/json", { status: 415 });
  const rawBody = await request.text();
  if (rawBody.length > 32_000) return new Response("Payload too large", { status: 413 });
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const eventType = String(payload["event"] ?? payload["type"] ?? "");
  if (eventType === "webhook.test" || eventType === "test") {
    return Response.json({ ok: true, message: "HomeStaff Site Doctor webhook is connected." });
  }
  const eventIdValue = payload["id"] ?? payload["notification_id"] ?? payload["event_id"] ?? payload["delivery_id"] ?? payload["incident_id"];
  const eventId = eventIdValue === undefined || eventIdValue === null ? "" : String(eventIdValue);
  if (!eventId) return new Response("Missing event ID", { status: 400 });
  if (eventId.length > 200) return new Response("Invalid event ID", { status: 400 });

  const monitor = payload["monitor"] && typeof payload["monitor"] === "object" ? payload["monitor"] as Record<string, unknown> : {};
  const data = payload["data"] && typeof payload["data"] === "object" ? payload["data"] as Record<string, unknown> : {};
  const monitorName = String(monitor["name"] ?? data["name"] ?? payload["monitor_name"] ?? payload["name"] ?? "UptimeIO monitor").slice(0, 160);
  const target = String(monitor["url"] ?? monitor["target"] ?? data["url"] ?? data["target"] ?? payload["monitor_url"] ?? payload["url"] ?? "").slice(0, 300);
  const summary = String(payload["message"] ?? payload["summary"] ?? payload["reason"] ?? data["message"] ?? data["summary"] ?? data["reason"] ?? eventType ?? "External monitor notification").slice(0, 280);
  const isDown = /down|incident|failed|failure/i.test(eventType);
  const isRecovery = /recover|up|resolved/i.test(eventType);
  const severity = isDown ? "high" : isRecovery ? "info" : "review";
  const recommendation = isDown
    ? "UptimeIO confirmed an external monitoring incident. Investigate the affected service, then verify recovery before closing the incident."
    : isRecovery
      ? "UptimeIO reported that the monitored service recovered. Verify HomeStaff and its dependent services before considering the incident resolved."
      : "UptimeIO sent an event that needs administrator review.";
  const reasons = [`Event: ${eventType || "unspecified"}`, `Monitor: ${monitorName}`, ...(target ? [`Target: ${target}`] : []), summary].slice(0, 6);

  const base = env?.SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = env?.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !serviceKey) return new Response("Monitoring storage unavailable", { status: 503 });
  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const runId = await deterministicEventUuid(eventId);
  try {
    const duplicateCheck = await doctorFetch(`${base}/rest/v1/homestaff_ai_operations_log?select=id&run_id=eq.${runId}&limit=1`, { headers });
    if (!duplicateCheck.ok) return new Response("Unable to check duplicate event", { status: 503 });
    if ((await duplicateCheck.json() as unknown[]).length > 0) {
      return Response.json({ ok: true, duplicate: true });
    }

    const audit = await doctorFetch(`${base}/rest/v1/homestaff_ai_operations_log`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        run_id: runId,
        actor_id: null,
        operation_type: "uptimeio_webhook",
        entity_type: "external_monitor",
        entity_id: null,
        severity,
        recommendation,
        reasons,
        action_taken: "none",
      }),
    });
    if (!audit.ok) {
      console.error("UptimeIO webhook audit insert failed.", audit.status);
      return new Response("Unable to record monitoring event", { status: 503 });
    }

    const adminsResponse = await doctorFetch(`${base}/rest/v1/user_roles?select=user_id&role=eq.admin`, { headers });
    if (adminsResponse.ok) {
      const admins = await adminsResponse.json() as Array<{ user_id: string }>;
      if (admins.length) {
        const title = isDown ? "External monitor detected an outage" : isRecovery ? "External monitor reports recovery" : "External monitoring update";
        const body = `${monitorName}: ${summary}${target ? ` Target: ${target}` : ""}`.slice(0, 490);
        const notifications = admins.map((admin) => ({
          recipient_id: admin.user_id,
          actor_id: null,
          kind: "system",
          title,
          body,
          link: "/admin",
          related_type: "external_monitor",
          related_id: null,
        }));
        const notificationResponse = await doctorFetch(`${base}/rest/v1/user_notifications`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
          body: JSON.stringify(notifications),
        });
        if (!notificationResponse.ok) console.error("UptimeIO admin notification insert failed.", notificationResponse.status);
      }
    } else {
      console.error("UptimeIO webhook could not list administrators.", adminsResponse.status);
    }
    return Response.json({ ok: true, recorded: true });
  } catch (error) {
    console.error("UptimeIO webhook processing failed.", error);
    return new Response("Monitoring event processing failed", { status: 503 });
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded twice.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Cloudflare passes runtime bindings as the second argument to Worker fetch.
    const runtimeEnv = (env && typeof env === "object" ? env : {}) as DoctorEnv;
    const url = new URL(request.url);
    if (url.pathname === "/api/uptimeio/webhook") {
      return withSecurityHeaders(await handleUptimeIoWebhook(request, runtimeEnv), request);
    }
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, runtimeEnv, ctx);
      return withSecurityHeaders(await normalizeCatastrophicSsrResponse(response), request);
    } catch (error) {
      console.error(error);
      return withSecurityHeaders(new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      }), request);
    }
  },
  scheduled(controller: ScheduledController, env: DoctorEnv, ctx: ScheduledContext) {
    const runtimeEnv = (env && typeof env === "object" ? env : {}) as DoctorEnv;
    ctx.waitUntil(runScheduledSiteDoctor(controller, runtimeEnv));
  },
};
