import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { limit } from "@/lib/marketplace.server";

const vacancySchema = z.object({
  title: z.string().trim().min(4).max(100),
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
type RpcClient = {
  rpc: (name: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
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
