import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { employerInterview, workerInterview } from "@/lib/interviews.server";

function clientFor(owner: { employer_id: string; worker_id: string }) {
  const predicates: Record<string, string> = {};
  const chain = {
    select: vi.fn(() => chain),
    eq: vi.fn((column: string, value: string) => {
      predicates[column] = value;
      return chain;
    }),
    maybeSingle: vi.fn(async () => ({
      error: null,
      data: Object.entries(predicates).every(
        ([key, value]) => key === "id" || owner[key as keyof typeof owner] === value,
      )
        ? { id: "interview", ...owner }
        : null,
    })),
  };
  return { client: { from: vi.fn(() => chain) } as unknown as SupabaseClient<Database>, chain };
}
describe("Interview ownership checks", () => {
  it("employers cannot access another employer’s interview", async () => {
    const { client, chain } = clientFor({ employer_id: "employer-a", worker_id: "worker-a" });
    await expect(employerInterview(client, "interview", "employer-b")).rejects.toThrow(
      "Interview access denied.",
    );
    expect(chain.eq).toHaveBeenCalledWith("employer_id", "employer-b");
  });
  it("workers cannot access another worker’s interview even with their own valid management link", async () => {
    const { client, chain } = clientFor({ employer_id: "employer-a", worker_id: "worker-a" });
    await expect(workerInterview(client, "interview", "worker-b")).rejects.toThrow(
      "Interview access denied.",
    );
    expect(chain.eq).toHaveBeenCalledWith("worker_id", "worker-b");
  });
  it("allows the authenticated employer to read their own interview", async () => {
    const { client } = clientFor({ employer_id: "employer-a", worker_id: "worker-a" });
    expect((await employerInterview(client, "interview", "employer-a")).id).toBe("interview");
  });
});
