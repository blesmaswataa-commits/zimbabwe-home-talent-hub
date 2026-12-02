import { z } from "zod";
import { managementSchema } from "./marketplace";
import type { Database } from "@/integrations/supabase/types";

export type InterviewRow = Database["public"]["Tables"]["interview_requests"]["Row"];
export type Participant = "employer" | "worker";
export const scheduleSchema = z.object({
  starts_at: z
    .string()
    .datetime({ offset: true })
    .refine((v) => Date.parse(v) > Date.now(), "Choose a future start time."),
  duration_minutes: z.coerce.number().pipe(z.union([z.literal(15), z.literal(30), z.literal(60)])),
});
export const requestSchema = scheduleSchema.extend({
  worker_id: z.string().uuid(),
  employer_name: z.string().trim().min(2).max(100),
  interview_type: z.enum(["video", "audio"]),
  message: z.string().trim().max(2000).default(""),
  website: z.string().max(0).default(""),
});
export const interviewActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["accept", "decline", "cancel"]), interview_id: z.string().uuid() }),
  scheduleSchema.extend({ action: z.literal("propose"), interview_id: z.string().uuid() }),
  z.object({
    action: z.literal("outcome"),
    interview_id: z.string().uuid(),
    outcome: z.enum(["hired", "not_hired", "no_show"]),
    notes: z.string().trim().max(1500).default(""),
  }),
  z.object({
    action: z.literal("report"),
    interview_id: z.string().uuid(),
    reason: z.string().trim().min(10).max(2000),
  }),
]);
export type InterviewAction = z.infer<typeof interviewActionSchema>;
export const workerActionSchema = z.object({
  key: managementSchema,
  action: interviewActionSchema,
});
export const joinSchema = z.object({ interview_id: z.string().uuid() });
export const workerJoinSchema = joinSchema.extend({ key: managementSchema });
export const adminInterviewSchema = z.object({
  interview_id: z.string().uuid(),
  action: z.enum(["admin_cancel", "admin_resolve"]),
  notes: z.string().trim().min(2).max(1500),
});

export function canAccept(row: Pick<InterviewRow, "status" | "proposed_by">, actor: Participant) {
  return (
    (row.status === "pending" && actor === "worker") ||
    (row.status === "proposed" && row.proposed_by !== actor)
  );
}
export function callWindow(
  row: Pick<InterviewRow, "status" | "starts_at" | "duration_minutes">,
  now = Date.now(),
) {
  if (row.status !== "accepted" || !row.starts_at) return false;
  const start = Date.parse(row.starts_at);
  return now >= start - 5 * 60_000 && now < start + row.duration_minutes * 60_000;
}
export function canReschedule(row: Pick<InterviewRow, "status" | "starts_at">, now = Date.now()) {
  return (
    ["pending", "proposed", "accepted"].includes(row.status) &&
    !!row.starts_at &&
    Date.parse(row.starts_at) > now
  );
}
// Datetime fields use Zimbabwe's fixed UTC+2 offset, independent of the device timezone.
export function zimbabweStart(date: string, time: string) {
  return new Date(`${date}T${time}:00+02:00`).toISOString();
}
export function interviewTime(value: string | null) {
  return value
    ? new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Harare",
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "Not scheduled";
}
export type InterviewView = Pick<
  InterviewRow,
  | "id"
  | "worker_id"
  | "employer_name"
  | "interview_type"
  | "starts_at"
  | "duration_minutes"
  | "message"
  | "status"
  | "proposed_by"
  | "outcome"
  | "created_at"
> & { worker_name: string; outcome_notes?: string };
