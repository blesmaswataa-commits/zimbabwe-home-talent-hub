import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequestHeader } from "@tanstack/react-start/server";
import { hash } from "@/lib/marketplace.server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { limit } from "@/lib/marketplace.server";
import { SHOWCASE_JOBS } from "@/lib/launch-showcase";
import { isLaunchShowcaseActive } from "@/lib/launch-showcase.server";

const vacancySchema = z.object({
  title: z.string().trim().min(5).max(100),
  category: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  suburb: z.string().trim().max(80).default(""),
  salary_min: z.number().min(0).max(100000).nullable(),
  salary_max: z.number().min(0).max(100000).nullable(),
  salary_currency: z.enum(["USD", "ZiG"]),
  arrangement: z.enum(["live_in", "live_out", "either"]),
  employment_type: z.enum(["full_time", "part_time", "temporary"]),
  description: z.string().trim().min(30).max(3000),
  requirements: z.string().trim().max(2000).default(""),
  application_deadline: z.string().nullable(),
});
type ApplicationRow = { [key: string]: string | number | boolean | null };
type JobApplicationsResult = { applicant: ApplicationRow[]; employer: ApplicationRow[] };
type RpcClient = {
  rpc: (name: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
};
export const createJobPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => vacancySchema.parse(input))
  .handler(async ({ data, context }) => {
    if (data.salary_min !== null && data.salary_max !== null && data.salary_max < data.salary_min)
      throw new Error("Maximum salary must be greater than or equal to minimum salary.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await limit(supabaseAdmin, `job-post:${context.userId}`, 5);
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_create_job_post", {
      _employer_id: context.userId,
      _title: data.title,
      _category: data.category,
      _city: data.city,
      _suburb: data.suburb,
      _salary_min: data.salary_min,
      _salary_max: data.salary_max,
      _salary_currency: data.salary_currency,
      _arrangement: data.arrangement,
      _employment_type: data.employment_type,
      _description: data.description,
      _requirements: data.requirements,
      _application_deadline: data.application_deadline || null,
    });
    if (result.error) throw new Error(result.error.message);
    return { id: String(result.data), status: "pending" as const };
  });

export const getPublicJobPosts = createServerFn({ method: "GET" })
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_public_job_posts");
    if (result.error) throw new Error("Unable to load vacancies right now.");
    const payload = result.data as unknown;
    const rows = Array.isArray(payload)
      ? payload
      : payload && typeof payload === "object" && Array.isArray((payload as { vacancies?: unknown }).vacancies)
        ? (payload as { vacancies: unknown[] }).vacancies
        : [];
    const ids = rows.map((row) => (row as { id?: string }).id).filter((id): id is string => Boolean(id));
    const promotions = ids.length
      ? await supabaseAdmin.from("monetization_promotions")
          .select("target_id,ends_at")
          .eq("service_area", "recruitment")
          .eq("target_type", "vacancy")
          .eq("status", "active")
          .gt("ends_at", new Date().toISOString())
          .in("target_id", ids)
      : { data: [], error: null };
    if (promotions.error) throw new Error("Unable to load vacancy promotion status.");
    const promotedIds = new Set((promotions.data ?? []).map((promotion) => promotion.target_id));
    const visibleJobs = (rows as Array<{
      id: string; title: string; category: string; city: string; suburb: string;
      salary_min: number | null; salary_max: number | null; salary_currency: string;
      arrangement: string; employment_type: string; description: string; requirements: string;
      application_deadline: string | null; created_at: string; views: number; likes: number; applications: number;
    }>).map((row) => ({ ...row, isPromoted: promotedIds.has(row.id), isShowcase: false as const }))
      .sort((a, b) => Number(b.isPromoted) - Number(a.isPromoted) || b.created_at.localeCompare(a.created_at));
    return await isLaunchShowcaseActive() ? [...visibleJobs, ...SHOWCASE_JOBS.map((job) => ({ ...job }))] : visibleJobs;
  });

export const recordPublicJobView = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const ip = getRequestHeader("cf-connecting-ip") || getRequestHeader("x-forwarded-for")?.split(",")[0] || "unknown";
    const agent = getRequestHeader("user-agent") || "browser";
    const viewerKey = await hash(`${ip}:${agent}`);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Bound anonymous view recording to 300 attempts per IP per hour.
    // The view RPC itself is service-role-only; browsers cannot call it directly.
    await limit(supabaseAdmin, "job-view", 300);
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_record_job_view", { _job_id: data.id, _viewer_key: viewerKey });
    if (result.error) throw new Error("Unable to record this view.");
    return { recorded: !!result.data };
  });

const applicationSchema = z.object({
  job_id: z.string().uuid(),
  worker_id: z.string().uuid().nullable().default(null),
  cover_message: z.string().trim().max(2000).default(""),
});
export const submitJobApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => applicationSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await limit(supabaseAdmin, `job-application:${context.userId}`, 10);
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_submit_job_application", {
      _applicant_id: context.userId,
      _job_id: data.job_id,
      _worker_id: data.worker_id,
      _cover_message: data.cover_message,
    });
    if (result.error) throw new Error(result.error.message);
    return { id: String(result.data) };
  });

export const getMyJobApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_my_job_applications", { _user_id: context.userId });
    if (result.error) throw new Error("Unable to load your applications.");
    const payload = result.data as Partial<JobApplicationsResult> | null;
    return {
      applicant: payload?.applicant ?? [],
      employer: payload?.employer ?? [],
    };
  });

const applicationStatusSchema = z.object({
  application_id: z.string().uuid(),
  status: z.enum(["under_review", "shortlisted", "interview", "hired", "unsuccessful"]),
  employer_note: z.string().trim().max(1500).default(""),
});
export const updateJobApplicationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => applicationStatusSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_update_job_application", {
      _employer_id: context.userId,
      _application_id: data.application_id,
      _status: data.status,
      _employer_note: data.employer_note,
    });
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });

const jobInteractionSchema = z.object({ job_id: z.string().uuid() });
export const toggleJobLike = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => jobInteractionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_toggle_job_like", { _user_id: context.userId, _job_id: data.job_id });
    if (result.error) throw new Error(result.error.message);
    return { liked: !!result.data };
  });
export const toggleJobSave = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => jobInteractionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_toggle_job_save", { _user_id: context.userId, _job_id: data.job_id });
    if (result.error) throw new Error(result.error.message);
    return { saved: !!result.data };
  });
export const getMySavedJobs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_my_saved_jobs", { _user_id: context.userId });
    if (result.error) throw new Error("Unable to load saved vacancies.");
    return (Array.isArray(result.data) ? result.data : []) as Array<{
      id: string; title: string; category: string; city: string; suburb: string;
      salary_min: number | null; salary_max: number | null; salary_currency: string;
      arrangement: string; employment_type: string; description: string; application_deadline: string | null;
      created_at: string;
    }>;
  });

export const getJobInteractionState = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => jobInteractionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_job_interaction_state", { _user_id: context.userId, _job_id: data.job_id });
    if (result.error) throw new Error("Unable to load saved status.");
    return (result.data ?? { liked: false, saved: false }) as { liked: boolean; saved: boolean };
  });

export const getMyJobPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const db = supabaseAdmin as unknown as RpcClient;
    const result = await db.rpc("homestaff_my_job_posts", { _employer_id: context.userId });
    if (result.error) throw new Error("Unable to load your vacancies.");
    return (Array.isArray(result.data) ? result.data : []) as Array<{
      id: string; title: string; category: string; city: string; suburb: string;
      salary_min: number | null; salary_max: number | null; salary_currency: string;
      arrangement: string; employment_type: string; description: string; application_deadline: string | null;
      status: string; admin_note: string; created_at: string; approved_at: string | null;
    }>;
  });


export const getMyAccountOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error) throw new Error("Unable to verify your account permissions.");
    if (role.data) return { isAdmin: true, worker: null, vacancyCount: 0, applicantCount: 0 };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [workerResult, jobsResult, applicationsResult] = await Promise.all([
      supabaseAdmin.from("workers").select("id,name,status").eq("auth_user_id", context.userId).maybeSingle(),
      (supabaseAdmin as unknown as RpcClient).rpc("homestaff_my_job_posts", { _employer_id: context.userId }),
      (supabaseAdmin as unknown as RpcClient).rpc("homestaff_my_job_applications", { _user_id: context.userId }),
    ]);
    if (workerResult.error) throw new Error("Unable to load your worker profile.");
    if (jobsResult.error || applicationsResult.error) throw new Error("Unable to load your account activity.");
    const jobs = Array.isArray(jobsResult.data) ? jobsResult.data : [];
    const appData = (applicationsResult.data ?? {}) as { applicant?: unknown[]; employer?: unknown[] };
    return {
      isAdmin: false,
      worker: workerResult.data ?? null,
      vacancyCount: jobs.length,
      applicantCount: Array.isArray(appData.applicant) ? appData.applicant.length : 0,
    };
  });
