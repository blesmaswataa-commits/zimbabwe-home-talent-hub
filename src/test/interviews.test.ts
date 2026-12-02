import { describe, expect, it } from "vitest";
import {
  callWindow,
  canAccept,
  canReschedule,
  requestSchema,
  scheduleSchema,
  zimbabweStart,
} from "@/lib/interviews";

describe("Interview permissions and scheduling", () => {
  it("permits only 15, 30 or 60 minute interviews", () => {
    const starts_at = "2099-12-03T10:00:00Z";
    for (const duration_minutes of [15, 30, 60])
      expect(scheduleSchema.safeParse({ starts_at, duration_minutes }).success).toBe(true);
    expect(scheduleSchema.safeParse({ starts_at, duration_minutes: 45 }).success).toBe(false);
  });
  it("supports video and audio, not other call types", () => {
    const data = {
      starts_at: "2099-12-03T10:00:00Z",
      duration_minutes: 30,
      worker_id: "00000000-0000-4000-8000-000000000001",
      employer_name: "Test employer",
    };
    for (const interview_type of ["video", "audio"])
      expect(requestSchema.safeParse({ ...data, interview_type }).success).toBe(true);
    expect(requestSchema.safeParse({ ...data, interview_type: "public" }).success).toBe(false);
  });
  it("does not let an employer accept their own request", () => {
    expect(canAccept({ status: "pending", proposed_by: "employer" }, "employer")).toBe(false);
    expect(canAccept({ status: "pending", proposed_by: "employer" }, "worker")).toBe(true);
  });
  it("only the other participant accepts a proposed time", () => {
    expect(canAccept({ status: "proposed", proposed_by: "worker" }, "worker")).toBe(false);
    expect(canAccept({ status: "proposed", proposed_by: "worker" }, "employer")).toBe(true);
  });
  it("refuses calls that are not accepted", () => {
    expect(
      callWindow(
        { status: "pending", starts_at: "2026-12-03T10:00:00Z", duration_minutes: 30 },
        Date.parse("2026-12-03T10:00:00Z"),
      ),
    ).toBe(false);
  });
  it("allows joins only from five minutes before start until the scheduled end", () => {
    const row = { status: "accepted", starts_at: "2026-12-03T10:00:00Z", duration_minutes: 15 };
    expect(callWindow(row, Date.parse("2026-12-03T09:54:59Z"))).toBe(false);
    expect(callWindow(row, Date.parse("2026-12-03T09:55:00Z"))).toBe(true);
    expect(callWindow(row, Date.parse("2026-12-03T10:15:00Z"))).toBe(false);
  });
  it("closed or already-started interviews cannot be rescheduled", () => {
    expect(canReschedule({ status: "cancelled", starts_at: "2099-12-03T10:00:00Z" })).toBe(false);
    expect(canReschedule({ status: "accepted", starts_at: "2020-12-03T10:00:00Z" })).toBe(false);
  });
  it("rejects past requests", () => {
    expect(
      scheduleSchema.safeParse({ starts_at: "2020-12-03T10:00:00Z", duration_minutes: 30 }).success,
    ).toBe(false);
  });
  it("converts Zimbabwe time consistently", () => {
    expect(zimbabweStart("2026-12-03", "12:00")).toBe("2026-12-03T10:00:00.000Z");
  });
});
