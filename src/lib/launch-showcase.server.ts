import { SHOWCASE_EXPIRES_AT, SHOWCASE_GENUINE_LISTING_LIMIT, SHOWCASE_STARTS_AT } from "@/lib/launch-showcase";

export async function isLaunchShowcaseActive(): Promise<boolean> {
  const supabaseUrl = process.env["SUPABASE_URL"] ?? "";
  // Never expose or enable illustrative adverts on production or any non-staging environment.
  if (!supabaseUrl.includes("ulcggdlxtrykvldoaong.supabase.co")) return false;

  const now = Date.now();
  if (now < Date.parse(SHOWCASE_STARTS_AT) || now >= Date.parse(SHOWCASE_EXPIRES_AT)) return false;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [workers, jobs, services] = await Promise.all([
    supabaseAdmin.from("workers").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabaseAdmin.from("job_posts").select("id", { count: "exact", head: true }).eq("status", "approved"),
    supabaseAdmin.from("service_listings").select("id", { count: "exact", head: true }).eq("status", "approved"),
  ]);
  if (workers.error || jobs.error || services.error) {
    // Fail closed: if genuine listing totals cannot be verified, hide showcase adverts.
    return false;
  }
  const genuineApproved = (workers.count ?? 0) + (jobs.count ?? 0) + (services.count ?? 0);
  return genuineApproved < SHOWCASE_GENUINE_LISTING_LIMIT;
}
