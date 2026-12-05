import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { managementSchema } from "./marketplace";
import {
  requestSchema,
  interviewActionSchema,
  workerActionSchema,
  adminInterviewSchema,
} from "./interviews";
import { authorizeManagement, check, limit } from "./marketplace.server";
import { employerInterview, workerInterview, interviewViews } from "./interviews.server";

export const requestInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => requestSchema.parse(data))
  .handler(async ({ data, context }) => {
    const profile = await context.supabase
      .from("workers")
      .select("id")
      .eq("id", data.worker_id)
      .eq("status", "approved")
      .maybeSingle();
    if (profile.error || !profile.data) throw new Error("This listing is not available.");
    // Session-verified identity only; caller cannot supply ownership, status or room names.
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `interview-request:${context.userId}`, 10);
    const result = await client
      .from("interview_requests")
      .insert({
        worker_id: data.worker_id,
        employer_id: context.userId,
        employer_name: data.employer_name,
        contact: "",
        interview_type: data.interview_type,
        starts_at: data.starts_at,
        preferred_date: new Intl.DateTimeFormat("en-CA", {
          timeZone: "Africa/Harare",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date(data.starts_at)),
        duration_minutes: data.duration_minutes,
        message: data.message,
        status: "pending",
        proposed_by: "employer",
      })
      .select("id")
      .single();
    check(result.error);
    if (!result.data) throw new Error("Unable to schedule the interview.");
    return { id: result.data.id };
  });

export const getEmployerInterviews = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `interview-read:${context.userId}`, 360);
    check((await client.rpc("interview_due_reminders")).error);
    const rows = await context.supabase
      .from("interview_requests")
      .select("*")
      .eq("employer_id", context.userId)
      .order("created_at", { ascending: false });
    check(rows.error);
    // Privileged names lookup is bounded to interviews read under the participant's RLS.
    const interviews = await interviewViews(client, rows.data ?? [], true);
    const notifications = await context.supabase
      .from("interview_notifications")
      .select("id,interview_id,kind,message,created_at")
      .eq("recipient_type", "employer")
      .eq("recipient_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    check(notifications.error);
    const ids = interviews.map((i) => i.id);
    const events = ids.length
      ? await context.supabase
          .from("interview_events")
          .select("id,interview_id,actor_type,kind,note,created_at")
          .in("interview_id", ids)
          .order("created_at", { ascending: false })
      : { data: [], error: null };
    check(events.error);
    return { interviews, notifications: notifications.data ?? [], events: events.data ?? [] };
  });

export const employerInterviewAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => interviewActionSchema.parse(data))
  .handler(async ({ data, context }) => {
    await employerInterview(context.supabase, data.interview_id, context.userId);
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `interview-action:${context.userId}`, 60);
    check(
      (
        await client.rpc("apply_interview_action", {
          _id: data.interview_id,
          _actor: "employer",
          _actor_id: context.userId,
          _action: data.action,
          _payload: { ...data },
        })
      ).error,
    );
    return { ok: true };
  });

export const getWorkerInterviews = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => managementSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `interview-worker-read:${context.userId}`, 360);
    const ownership = await client.from("workers").select("auth_user_id").eq("id", data.id).maybeSingle();
    if (ownership.error || ownership.data?.auth_user_id !== context.userId) throw new Error("This profile is not linked to your account. Contact HomeStaff to verify and claim an existing profile.");
    await authorizeManagement(client, data.id, data.token);
    check((await client.rpc("interview_due_reminders")).error);
    const rows = await client
      .from("interview_requests")
      .select("*")
      .eq("worker_id", data.id)
      .order("created_at", { ascending: false });
    check(rows.error);
    const interviews = await interviewViews(client, rows.data ?? []);
    const notifications = await client
      .from("interview_notifications")
      .select("id,interview_id,kind,message,created_at")
      .eq("recipient_type", "worker")
      .eq("recipient_id", data.id)
      .order("created_at", { ascending: false })
      .limit(50);
    check(notifications.error);
    const ids = interviews.map((i) => i.id);
    const events = ids.length
      ? await client
          .from("interview_events")
          .select("id,interview_id,actor_type,kind,note,created_at")
          .in("interview_id", ids)
          .order("created_at", { ascending: false })
      : { data: [], error: null };
    check(events.error);
    return { interviews, notifications: notifications.data ?? [], events: events.data ?? [] };
  });

export const workerInterviewAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => workerActionSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    await limit(client, `interview-worker-action:${context.userId}`, 60);
    const ownership = await client.from("workers").select("auth_user_id").eq("id", data.key.id).maybeSingle();
    if (ownership.error || ownership.data?.auth_user_id !== context.userId) throw new Error("This profile is not linked to your account. Contact HomeStaff to verify and claim an existing profile.");
    await authorizeManagement(client, data.key.id, data.key.token);
    await workerInterview(client, data.action.interview_id, data.key.id);
    check(
      (
        await client.rpc("apply_interview_action", {
          _id: data.action.interview_id,
          _actor: "worker",
          _actor_id: data.key.id,
          _action: data.action.action,
          _payload: { ...data.action },
        })
      ).error,
    );
    return { ok: true };
  });

export const adminInterviewAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => adminInterviewSchema.parse(data))
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Admin access required.");
    const { supabaseAdmin: client } = await import("@/integrations/supabase/client.server");
    check(
      (
        await client.rpc("apply_interview_action", {
          _id: data.interview_id,
          _actor: "admin",
          _actor_id: context.userId,
          _action: data.action,
          _payload: { notes: data.notes },
        })
      ).error,
    );
    return { ok: true };
  });
