import { createServerFn } from "@tanstack/react-start";
import { buildShowcaseWorkers } from "@/lib/launch-showcase";
import { isLaunchShowcaseActive } from "@/lib/launch-showcase.server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  activeListing,
  isEmployerAccount,
  registrationSchema,
  messageSchema,
  managementSchema,
  paymentSchema,
  settingsSchema,
  toWorker,
} from "./marketplace";
export { requestInterview } from "./interviews.functions";
import {
  authorizeManagement,
  check,
  hash,
  limit,
  publicClient,
  signedFile,
  validFile,
} from "./marketplace.server";

export const getMarketplace = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient(process.env["SUPABASE_URL"], process.env["SUPABASE_PUBLISHABLE_KEY"]);
  const [workers, settings] = await Promise.all([
    client.from("workers").select("id,name,category,city,suburb,experience,salary,arrangement,availability,intro,photo_path,status,listing,created_at").order("created_at", { ascending: false }),
    client.from("business_settings").select("*").eq("id", 1).single(),
  ]);
  check(workers.error);
  check(settings.error);
  // Bucket is private with no public read rule; sign photos server-side only for rows RLS already returned as approved.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const profiles = await Promise.all(
    (workers.data ?? [])
      .filter((w) => w.status === "approved" && registrationSchema.shape.intro.safeParse(w.intro).success)
      .map(async (w) => toWorker({ ...w, age: null, phone: "", auth_user_id: null, boost_expires_at: null } as import("./marketplace").WorkerRow, await signedFile(supabaseAdmin, w.photo_path))),
  );
  const workerIds = profiles.map((worker) => worker.id);
  const promotions = workerIds.length
    ? await supabaseAdmin.from("monetization_promotions")
        .select("target_id")
        .eq("service_area", "recruitment")
        .eq("target_type", "worker")
        .eq("status", "active")
        .gt("ends_at", new Date().toISOString())
        .in("target_id", workerIds)
    : { data: [], error: null };
  check(promotions.error);
  const promotedIds = new Set((promotions.data ?? []).map((promotion) => promotion.target_id));
  const visibleWorkers = profiles.map((worker) => promotedIds.has(worker.id) ? { ...worker, listing: "featured" as const } : worker);
  const showcaseWorkers = await isLaunchShowcaseActive() ? buildShowcaseWorkers() : [];
  return { workers: [...visibleWorkers, ...showcaseWorkers], settings: settings.data };
});
const workerContactSchema = z.object({ workerId: z.string().uuid() });
export const getWorkerContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => workerContactSchema.parse(data))
  .handler(async ({ data, context }) => {
    // Require an employer role on the signed-in user's own RLS-protected profile.
    const account = await context.supabase
      .from("homestaff_profiles")
      .select("account_types")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (account.error || !isEmployerAccount(account.data?.account_types)) {
      throw new Error("An employer account is required to view worker contact details.");
    }
    // Contact details remain server-side and are returned only for approved workers.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin
      .from("workers")
      .select("phone")
      .eq("id", data.workerId)
      .eq("status", "approved")
      .maybeSingle();
    if (result.error || !result.data) throw new Error("This worker is not available.");
    return { phone: result.data.phone };
  });
export const registerWorker = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: FormData) => {
    if (!(input instanceof FormData)) throw new Error("Invalid form.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const fields = registrationSchema.parse(Object.fromEntries(data.entries()));
    const photo = await validFile(data.get("photo"), true),
      cv = await validFile(data.get("cv"), false);
    if (!photo) throw new Error("Photo is required.");
    // Explicitly public, bounded submission endpoint. Privileged writes never accept status, boost or ownership from the caller.
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, "registration", 5);
    const id = crypto.randomUUID(),
      token = crypto.randomUUID(),
      paths: string[] = [];
    try {
      const photoPath = `${id}/photo.${photo.extension}`;
      check(
        (
          await client.storage
            .from("worker-files")
            .upload(photoPath, photo.bytes, { contentType: photo.mime })
        ).error,
      );
      paths.push(photoPath);
      let cvPath: string | null = null;
      if (cv) {
        cvPath = `${id}/cv.pdf`;
        check(
          (
            await client.storage
              .from("worker-files")
              .upload(cvPath, cv.bytes, { contentType: cv.mime })
          ).error,
        );
        paths.push(cvPath);
      }
      const { consent, website, reference_notes, ...profile } = fields;
      check(
        (
          await client
            .from("workers")
            .insert({ ...profile, id, auth_user_id: context.userId, photo_path: photoPath, status: "pending", listing: "free" })
        ).error,
      );
      const privateResult = await client
        .from("worker_private")
        .insert({ worker_id: id, token_hash: await hash(token), reference_notes, cv_path: cvPath });
      if (privateResult.error) {
        await client.from("workers").delete().eq("id", id);
        check(privateResult.error);
      }
      return { id, token };
    } catch (e) {
      if (paths.length) await client.storage.from("worker-files").remove(paths);
      throw e;
    }
  });


export const getMyWorkerCvStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    const worker = await client.from("workers").select("id").eq("auth_user_id", context.userId).maybeSingle();
    if (worker.error) throw new Error("Could not load your worker profile.");
    if (!worker.data) return { hasWorkerProfile: false, hasCv: false };
    const privateRow = await client.from("worker_private").select("cv_path").eq("worker_id", worker.data.id).maybeSingle();
    if (privateRow.error) throw new Error("Could not check your CV status.");
    return { hasWorkerProfile: true, hasCv: Boolean(privateRow.data?.cv_path) };
  });

export const uploadMyWorkerCv = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: FormData) => {
    if (!(input instanceof FormData)) throw new Error("Invalid CV upload.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const cv = await validFile(data.get("cv"), false);
    if (!cv) throw new Error("Choose a PDF CV to upload.");
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    const worker = await client.from("workers").select("id").eq("auth_user_id", context.userId).maybeSingle();
    if (worker.error || !worker.data) throw new Error("Create your worker registration first. You can upload your CV here afterwards.");
    const path = `${worker.data.id}/cv.pdf`;
    const uploaded = await client.storage.from("worker-files").upload(path, cv.bytes, { upsert: true, contentType: "application/pdf" });
    check(uploaded.error);
    const updated = await client.from("worker_private").update({ cv_path: path }).eq("worker_id", worker.data.id);
    if (updated.error) {
      await client.storage.from("worker-files").remove([path]);
      throw new Error("Your CV could not be linked to your worker profile. Please try again.");
    }
    return { ok: true };
  });

export const submitMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => messageSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `inbox:${context.userId}`, 10);
    const { website, ...message } = data;
    if (message.worker_id) {
      const { data: w } = await client
        .from("workers")
        .select("id")
        .eq("id", message.worker_id)
        .eq("status", "approved")
        .maybeSingle();
      if (!w) throw new Error("This listing is not available.");
    }
    check((await client.from("inbox").insert(message)).error);
    return { ok: true };
  });
export const manageRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => managementSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `management:${context.userId}`, 60);
    const ownership = await client.from("workers").select("auth_user_id").eq("id", data.id).maybeSingle();
    if (ownership.error || ownership.data?.auth_user_id !== context.userId) throw new Error("This profile is not linked to your account. Contact HomeStaff to verify and claim an existing profile.");
    const privateData = await authorizeManagement(client, data.id, data.token);
    const worker = await client.from("workers").select("*").eq("id", data.id).single();
    check(worker.error);
    if (!worker.data) throw new Error("Profile not found.");
    const payments = await client
      .from("boost_payments")
      .select("id,plan,amount,reference,status,created_at")
      .eq("worker_id", data.id)
      .order("created_at", { ascending: false });
    check(payments.error);
    return {
      worker: toWorker(worker.data, await signedFile(client, worker.data.photo_path)),
      status: worker.data.status,
      review_note: privateData.review_note,
      payments: payments.data ?? [],
    };
  });
export const withdrawRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => managementSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `management:${context.userId}`, 60);
    const ownership = await client.from("workers").select("auth_user_id").eq("id", data.id).maybeSingle();
    if (ownership.error || ownership.data?.auth_user_id !== context.userId) throw new Error("This profile is not linked to your account. Contact HomeStaff to verify and claim an existing profile.");
    await authorizeManagement(client, data.id, data.token);
    check((await client.from("workers").update({ status: "removed" }).eq("id", data.id)).error);
    return { ok: true };
  });
export const submitPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => paymentSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `payment:${context.userId}`, 10);
    const ownership = await client.from("workers").select("auth_user_id").eq("id", data.id).maybeSingle();
    if (ownership.error || ownership.data?.auth_user_id !== context.userId) throw new Error("This profile is not linked to your account. Contact HomeStaff to verify and claim an existing profile.");
    await authorizeManagement(client, data.id, data.token);
    const { data: w } = await client.from("workers").select("*").eq("id", data.id).single();
    if (!w || w.status !== "approved") throw new Error("Your profile must be approved first.");
    if (activeListing(w) !== "free") throw new Error("Wait until your current boost expires.");
    const { data: s } = await client.from("business_settings").select("*").eq("id", 1).single();
    const amount = data.plan === "featured" ? s?.featured_price : s?.premium_price;
    if (!amount || !s?.payment_instructions.trim())
      throw new Error("Paid boosts are not open yet.");
    check(
      (
        await client
          .from("boost_payments")
          .insert({ worker_id: data.id, plan: data.plan, amount, reference: data.reference })
      ).error,
    );
    return { ok: true };
  });
export const getAdminData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const client = context.supabase;
    const role = await client.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [workers, privateRows, payments, interviews, inbox, settings, interviewEvents, moderationEvents] =
      await Promise.all([
        supabaseAdmin.from("workers").select("*").order("created_at", { ascending: false }),
        client.from("worker_private").select("worker_id,cv_path,reference_notes,review_note"),
        client.from("boost_payments").select("*").order("created_at", { ascending: false }),
        client
          .from("interview_requests")
          .select(
            "id,worker_id,employer_id,employer_name,contact,preferred_date,message,status,created_at,interview_type,starts_at,duration_minutes,outcome,reported_at,report_reason,report_resolved_at",
          )
          .order("created_at", { ascending: false }),
        client.from("inbox").select("*").order("created_at", { ascending: false }),
        client.from("business_settings").select("*").eq("id", 1).single(),
        client.from("interview_events").select("*").order("created_at", { ascending: false }),
        client.from("worker_moderation_events").select("*").order("created_at", { ascending: false }).limit(100),
      ]);
    // Moderation history is an optional legacy table on some existing deployments.
    // A missing table must not prevent an administrator from opening the dashboard.
    [workers, privateRows, payments, interviews, inbox, settings, interviewEvents].forEach((r) =>
      check(r.error),
    );
    const jobDb = supabaseAdmin as unknown as {
      rpc: (name: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
    };
    const jobResult = await jobDb.rpc("homestaff_admin_job_posts");
    if (jobResult.error) throw new Error(jobResult.error.message);
    const jobPosts = Array.isArray(jobResult.data) ? jobResult.data : [];
    const profiles = await Promise.all(
      (workers.data ?? []).map(async (w) => {
        const p = privateRows.data?.find((p) => p.worker_id === w.id);
        return {
          ...toWorker(w, await signedFile(supabaseAdmin, w.photo_path)),
          status: w.status,
          created_at: w.created_at,
          boost_expires_at: w.boost_expires_at,
          reference_notes: p?.reference_notes ?? "",
          review_note: p?.review_note ?? "",
          cvUrl: await signedFile(supabaseAdmin, p?.cv_path ?? null),
        };
      }),
    );
    return {
      workers: profiles,
      payments: payments.data ?? [],
      interviews: interviews.data ?? [],
      inbox: inbox.data ?? [],
      settings: settings.data,
      interviewEvents: interviewEvents.data ?? [],
      moderationEvents: moderationEvents.data ?? [],
      jobPosts,
    };
  });
const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("moderate"),
    id: z.string().uuid(),
    status: z.enum(["approved", "rejected", "removed"]),
    note: z.string().max(1500),
  }),
  z.object({ action: z.literal("payment"), id: z.string().uuid(), confirm: z.boolean() }),
  z.object({ action: z.literal("end_boost"), id: z.string().uuid() }),
  z.object({
    action: z.literal("interview"),
    id: z.string().uuid(),
    status: z.enum(["new", "contacted", "closed"]),
  }),
  z.object({
    action: z.literal("inbox"),
    id: z.string().uuid(),
    status: z.enum(["new", "resolved"]),
  }),
  z.object({ action: z.literal("settings"), settings: settingsSchema }),
  z.object({ action: z.literal("job_moderate"), id: z.string().uuid(), status: z.enum(["approved", "rejected", "closed"]), note: z.string().max(1500) }),
]);
export type AdminAction = z.infer<typeof actionSchema>;
export const adminAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => actionSchema.parse(data))
  .handler(async ({ data, context }) => {
    const client = context.supabase;
    const role = await client.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    if (data.action === "moderate") {
      if (data.status === "approved") {
        const candidate = await client.from("workers").select("intro").eq("id", data.id).maybeSingle();
        check(candidate.error);
        if (!candidate.data) throw new Error("Worker profile not found.");
        const privateCv = await client.from("worker_private").select("cv_path").eq("worker_id", data.id).maybeSingle();
        check(privateCv.error);
        if (!privateCv.data?.cv_path) throw new Error("A CV is required before approving this worker. The worker can upload it later from My HomeStaff profile.");
        const profileQuality = registrationSchema.shape.intro.safeParse(candidate.data.intro);
        if (!profileQuality.success) {
          throw new Error("This profile cannot be approved yet: " + (profileQuality.error.issues[0]?.message ?? "Please improve the introduction."));
        }
      }
      // The database function verifies the caller's admin role and atomically
      // updates status, review note and the immutable moderation event.
      check((await client.rpc("admin_moderate_worker", {
        _worker_id: data.id,
        _new_status: data.status,
        _note: data.note,
      })).error);
    }
    if (data.action === "payment")
      check((await client.rpc("decide_payment", { _id: data.id, _confirm: data.confirm })).error);
    if (data.action === "end_boost")
      check((await client.rpc("end_boost", { _worker: data.id })).error);
    if (data.action === "interview") {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      check(
        (
          await supabaseAdmin.rpc("admin_legacy_interview_status", {
            _id: data.id,
            _admin: context.userId,
            _status: data.status,
          })
        ).error,
      );
    }
    if (data.action === "inbox")
      check((await client.from("inbox").update({ status: data.status }).eq("id", data.id)).error);
    if (data.action === "settings")
      check((await client.from("business_settings").update(data.settings).eq("id", 1)).error);
    if (data.action === "job_moderate") {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const jobDb = supabaseAdmin as unknown as {
        rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
      };
      const result = await jobDb.rpc("homestaff_moderate_job_post", {
        _job_id: data.id, _status: data.status, _admin_note: data.note,
      });
      if (result.error) throw new Error(result.error.message);
    }
    return { ok: true };
  });
const exportSchema = z.object({ kind: z.enum(["workers", "employers", "payments", "reports"]) });
export const exportAdminCsv = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => exportSchema.parse(data))
  .handler(async ({ data, context }) => {
    const client = context.supabase;
    const role = await client.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const names = async () => {
      const r = await client.from("workers").select("id,name");
      check(r.error);
      return new Map((r.data ?? []).map((w) => [w.id, w.name]));
    };
    if (data.kind === "workers") {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const r = await supabaseAdmin
        .from("workers")
        .select(
          "id,name,phone,category,city,suburb,experience,salary,arrangement,availability,status,listing,boost_expires_at,created_at",
        )
        .order("created_at", { ascending: false });
      check(r.error);
      return {
        rows: (r.data ?? []) as Record<string, string | number | boolean | null>[],
        columns: [
          "id",
          "name",
          "phone",
          "category",
          "city",
          "suburb",
          "experience",
          "salary",
          "arrangement",
          "availability",
          "status",
          "listing",
          "boost_expires_at",
          "created_at",
        ],
      };
    }
    const n = await names();
    if (data.kind === "employers") {
      const r = await client
        .from("interview_requests")
        .select("id,employer_name,contact,worker_id,preferred_date,status,created_at")
        .order("created_at", { ascending: false });
      check(r.error);
      return {
        rows: (r.data ?? []).map((i) => ({ ...i, worker: n.get(i.worker_id) ?? "" })) as Record<
          string,
          string | number | boolean | null
        >[],
        columns: [
          "id",
          "employer_name",
          "contact",
          "worker",
          "preferred_date",
          "status",
          "created_at",
        ],
      };
    }
    if (data.kind === "payments") {
      const r = await client
        .from("boost_payments")
        .select("id,worker_id,plan,amount,reference,status,confirmed_at,created_at")
        .order("created_at", { ascending: false });
      check(r.error);
      return {
        rows: (r.data ?? []).map((p) => ({ ...p, worker: n.get(p.worker_id) ?? "" })) as Record<
          string,
          string | number | boolean | null
        >[],
        columns: [
          "id",
          "worker",
          "plan",
          "amount",
          "reference",
          "status",
          "confirmed_at",
          "created_at",
        ],
      };
    }
    const r = await client
      .from("inbox")
      .select("id,name,contact,worker_id,message,status,created_at")
      .eq("kind", "report")
      .order("created_at", { ascending: false });
    check(r.error);
    return {
      rows: (r.data ?? []).map((i) => ({
        ...i,
        profile: i.worker_id ? (n.get(i.worker_id) ?? "") : "",
      })) as Record<string, string | number | boolean | null>[],
      columns: ["id", "name", "contact", "profile", "message", "status", "created_at"],
    };
  });

const workerClaimSchema = z.object({
  workerId: z.string().uuid(),
  contactPhone: z.string().trim().min(7).max(30),
  verificationNote: z.string().trim().min(15).max(1500),
});
export const requestWorkerProfileClaim = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => workerClaimSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `worker-claim:${context.userId}`, 3);
    const worker = await client.from("workers").select("id,status,auth_user_id").eq("id", data.workerId).maybeSingle();
    if (worker.error || !worker.data || worker.data.status !== "approved" || worker.data.auth_user_id) {
      throw new Error("This profile is not currently available to claim.");
    }
    const alreadyLinked = await client.from("workers").select("id").eq("auth_user_id", context.userId).limit(1);
    if (alreadyLinked.error) throw new Error("Could not verify your existing worker account.");
    if (alreadyLinked.data?.length) throw new Error("Your account is already linked to a worker profile. Contact HomeStaff support if this is incorrect.");
    const existing = await client.from("worker_profile_claim_requests").select("id").eq("worker_id", data.workerId).eq("claimant_id", context.userId).eq("status", "pending").maybeSingle();
    if (existing.error) throw new Error("Could not check your previous claim.");
    if (existing.data) throw new Error("You already have a pending request for this profile.");
    const result = await client.from("worker_profile_claim_requests").insert({
      worker_id: data.workerId,
      claimant_id: context.userId,
      contact_phone: data.contactPhone,
      verification_note: data.verificationNote,
    }).select("id").single();
    if (result.error) {
      if (result.error.code === "23505") throw new Error("A claim request is already pending for this profile or account.");
      throw new Error("Your claim request could not be submitted. Please try again.");
    }
    return { ok: true, requestId: result.data.id };
  });

export const getWorkerProfileClaims = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    const result = await client.from("worker_profile_claim_requests")
      .select("id,worker_id,claimant_id,contact_phone,verification_note,status,admin_note,created_at,workers(name,phone,city,suburb)")
      .eq("status", "pending").order("created_at", { ascending: true });
    if (result.error) throw new Error("Could not load worker profile claim requests.");
    return (result.data ?? []).map((row: any) => ({
      id: row.id, worker_id: row.worker_id, claimant_id: row.claimant_id,
      contact_phone: row.contact_phone, verification_note: row.verification_note,
      status: row.status, admin_note: row.admin_note, created_at: row.created_at,
      worker: Array.isArray(row.workers) ? row.workers[0] ?? null : row.workers,
    }));
  });

const reviewWorkerClaimSchema = z.object({
  claimId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  adminNote: z.string().trim().max(1500).default(""),
});
export const reviewWorkerProfileClaim = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewWorkerClaimSchema.parse(input))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const result = await context.supabase.rpc("homestaff_review_worker_profile_claim", {
      _claim_id: data.claimId, _decision: data.decision, _admin_note: data.adminNote,
    });
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });

const conversationStartSchema = z.object({
  targetType: z.enum(["profile","worker","vacancy","listing"]),
  targetId: z.string().uuid(),
});
export const startConversation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => conversationStartSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `chat-start:${context.userId}`, 12);
    let recipientId: string | null = null;
    let contextType: "general" | "worker" | "vacancy" | "property" | "marketplace" | "home_service" | "accommodation" = "general";
    let subject = "HomeStaff conversation";
    if (data.targetType === "profile") {
      const result = await client.from("homestaff_public_profiles").select("user_id,business_name,display_name").eq("user_id", data.targetId).maybeSingle();
      if (result.error || !result.data) throw new Error("This HomeStaff profile is not available.");
      recipientId = result.data.user_id;
      subject = result.data.business_name || result.data.display_name || subject;
    } else if (data.targetType === "worker") {
      const result = await client.from("workers").select("auth_user_id,name").eq("id", data.targetId).eq("status", "approved").maybeSingle();
      if (result.error || !result.data?.auth_user_id) throw new Error("This worker is not available for messages.");
      recipientId = result.data.auth_user_id;
      contextType = "worker";
      subject = `Worker profile: ${result.data.name}`;
    } else if (data.targetType === "vacancy") {
      const result = await client.from("job_posts").select("employer_id,title,status").eq("id", data.targetId).eq("status", "approved").maybeSingle();
      if (result.error || !result.data?.employer_id) throw new Error("This vacancy is not available for messages.");
      recipientId = result.data.employer_id;
      contextType = "vacancy";
      subject = `Vacancy: ${result.data.title}`;
    } else {
      const result = await client.from("service_listings").select("owner_id,title,listing_type,status").eq("id", data.targetId).eq("status", "approved").maybeSingle();
      if (result.error || !result.data?.owner_id) throw new Error("This listing is not available for messages.");
      recipientId = result.data.owner_id;
      contextType = result.data.listing_type === "property" ? "property" : result.data.listing_type === "marketplace" ? "marketplace" : result.data.listing_type === "accommodation" ? "accommodation" : "home_service";
      subject = `Enquiry: ${result.data.title}`;
    }
    if (!recipientId || recipientId === context.userId) throw new Error("You cannot start a conversation with your own account.");
    let existingQuery = client.from("message_threads").select("id").eq("context_type", contextType).eq("context_id", data.targetId).or(`and(created_by.eq.${context.userId},recipient_id.eq.${recipientId}),and(created_by.eq.${recipientId},recipient_id.eq.${context.userId})`).order("last_message_at", { ascending: false }).limit(1);
    const existing = await existingQuery.maybeSingle();
    if (existing.error) throw new Error("Could not check existing conversations.");
    if (existing.data?.id) return { threadId: existing.data.id };
    const created = await client.from("message_threads").insert({ created_by: context.userId, recipient_id: recipientId, subject, context_type: contextType, context_id: data.targetId }).select("id").single();
    if (created.error) throw new Error("Could not start this conversation. Please try again.");
    return { threadId: created.data.id };
  });

const chatMessageSchema = z.object({ threadId: z.string().uuid(), body: z.string().trim().min(1).max(5000) });
export const sendChatMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => chatMessageSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `chat-send:${context.userId}`, 40);
    const member = await client.from("message_thread_members").select("thread_id").eq("thread_id", data.threadId).eq("user_id", context.userId).maybeSingle();
    if (member.error || !member.data) throw new Error("You are not a member of this conversation.");
    const result = await client.from("messages").insert({ thread_id: data.threadId, sender_id: context.userId, body: data.body }).select("id,thread_id,sender_id,body,created_at").single();
    if (result.error) throw new Error("Message could not be sent. Please try again.");
    return result.data;
  });
