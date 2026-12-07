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

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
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
    try {
      let response = await check.run();
      if (!response.ok) response = await check.run(); // One safe retry; no records are changed.
      if (!response.ok) failures.push(`${check.name} returned HTTP ${response.status} after an automatic retry.`);
    } catch (cause) {
      try {
        const response = await check.run();
        if (!response.ok) failures.push(`${check.name} returned HTTP ${response.status} after an automatic retry.`);
      } catch (retryCause) {
        const message = retryCause instanceof Error ? retryCause.message : String(retryCause);
        failures.push(`${check.name} failed twice: ${message.slice(0, 160)}`);
      }
    }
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
      action_taken: isIncident ? "automatic_retry_only" : "recovery_verified",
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
        kind: "system_health",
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

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded twice.
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
  scheduled(controller: ScheduledController, env: DoctorEnv, ctx: ScheduledContext) {
    ctx.waitUntil(runScheduledSiteDoctor(controller, env));
  },
};
