import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { InterviewRow } from "@/lib/interviews";
import { interviewViews } from "@/lib/interviews.server";

const client = {
  from: () => ({
    select: () => ({
      in: async () => ({ data: [{ id: "worker", name: "Test worker" }], error: null }),
    }),
  }),
} as unknown as SupabaseClient<Database>;
const row = {
  id: "interview",
  worker_id: "worker",
  employer_name: "Test employer",
  interview_type: "audio",
  starts_at: "2026-12-03T10:00:00Z",
  duration_minutes: 30,
  message: "",
  status: "completed",
  proposed_by: "employer",
  outcome: "hired",
  created_at: "2026-12-02T10:00:00Z",
  outcome_notes: "Employer confidential assessment",
  contact: "Private contact",
  room_name: "Private room",
} as InterviewRow;

describe("Participant interview privacy", () => {
  it("never sends employer outcome notes, contacts or room names to a worker", async () => {
    const result = (await interviewViews(client, [row])).at(0);
    expect(result?.worker_name).toBe("Test worker");
    expect(result).not.toHaveProperty("outcome_notes");
    expect(result).not.toHaveProperty("contact");
    expect(result).not.toHaveProperty("room_name");
  });
  it("returns private outcome notes only when preparing the employer’s own view", async () => {
    const result = (await interviewViews(client, [row], true)).at(0);
    expect(result?.outcome_notes).toBe("Employer confidential assessment");
    expect(result).not.toHaveProperty("contact");
    expect(result).not.toHaveProperty("room_name");
  });
});
