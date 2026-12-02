import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { InterviewRow, InterviewView } from "./interviews";
import { check } from "./marketplace.server";

export async function employerInterview(
  client: SupabaseClient<Database>,
  id: string,
  userId: string,
) {
  const result = await client
    .from("interview_requests")
    .select("*")
    .eq("id", id)
    .eq("employer_id", userId)
    .maybeSingle();
  if (result.error || !result.data) throw new Error("Interview access denied.");
  return result.data;
}
export async function workerInterview(
  client: SupabaseClient<Database>,
  id: string,
  workerId: string,
) {
  const result = await client
    .from("interview_requests")
    .select("*")
    .eq("id", id)
    .eq("worker_id", workerId)
    .maybeSingle();
  if (result.error || !result.data) throw new Error("Interview access denied.");
  return result.data;
}
export async function interviewViews(
  client: SupabaseClient<Database>,
  rows: InterviewRow[],
  includeEmployerNotes = false,
): Promise<InterviewView[]> {
  const ids = [...new Set(rows.map((row) => row.worker_id))];
  const names = new Map<string, string>();
  if (ids.length) {
    const result = await client.from("workers").select("id,name").in("id", ids);
    check(result.error);
    for (const row of result.data ?? []) names.set(row.id, row.name);
  }
  return rows.map((row) => ({
    id: row.id,
    worker_id: row.worker_id,
    worker_name: names.get(row.worker_id) ?? "Worker",
    employer_name: row.employer_name,
    interview_type: row.interview_type,
    starts_at: row.starts_at,
    duration_minutes: row.duration_minutes,
    message: row.message,
    status: row.status,
    proposed_by: row.proposed_by,
    outcome: row.outcome,
    created_at: row.created_at,
    ...(includeEmployerNotes ? { outcome_notes: row.outcome_notes } : {}),
  }));
}
