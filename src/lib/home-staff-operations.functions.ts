import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Finding = {
  entityType: "worker" | "worker_claim" | "vacancy" | "service_listing";
  entityId: string;
  title: string;
  severity: "info" | "review" | "high";
  recommendation: string;
  reasons: string[];
};

export const runHomeStaffOperations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Admin access required.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const jobDb = supabaseAdmin as unknown as {
      rpc: (name: string) => Promise<{ data: unknown; error: { message: string } | null }>;
    };
    const [workersResult, claimsResult, jobsResult, listingsResult] = await Promise.all([
      supabaseAdmin.from("workers")
        .select("id,name,category,city,experience,intro,age,photo_path,status,auth_user_id")
        .eq("status", "pending").order("created_at", { ascending: true }).limit(50),
      supabaseAdmin.from("worker_profile_claim_requests")
        .select("id,worker_id,verification_note,status,workers(name)")
        .eq("status", "pending").order("created_at", { ascending: true }).limit(50),
      jobDb.rpc("homestaff_admin_job_posts"),
      supabaseAdmin.from("service_listings")
        .select("id,title,listing_type,city,description,price_label,status")
        .eq("status", "pending").order("created_at", { ascending: true }).limit(50),
    ]);
    if (workersResult.error) throw new Error("Could not inspect pending worker registrations.");
    if (claimsResult.error) throw new Error("Could not inspect profile claims.");
    if (jobsResult.error) throw new Error("Could not inspect pending vacancies.");
    if (listingsResult.error) throw new Error("Could not inspect service listings.");

    const findings: Finding[] = [];
    for (const worker of workersResult.data ?? []) {
      const reasons: string[] = [];
      if (!worker.name?.trim()) reasons.push("Worker name is missing.");
      if (!worker.category) reasons.push("Work category is missing.");
      if (!worker.city?.trim()) reasons.push("Location is missing.");
      if (!worker.intro?.trim() || worker.intro.trim().length < 30) reasons.push("Introduction is missing or unusually short.");
      if (!worker.photo_path) reasons.push("Profile photo is missing.");
      if (worker.age != null && (worker.age < 18 || worker.age > 100)) reasons.push("Age is outside the allowed profile range.");
      findings.push({
        entityType: "worker", entityId: worker.id, title: worker.name || "Unnamed worker",
        severity: reasons.length ? "review" : "info",
        recommendation: reasons.length ? "More information needed" : "Ready for human review",
        reasons: reasons.length ? reasons : ["Basic required fields are present; inspect the photo, CV and references in the secure admin dashboard."],
      });
    }
    for (const claim of claimsResult.data ?? []) {
      const reasons: string[] = [];
      if ((claim.verification_note ?? "").trim().length < 30) reasons.push("Ownership explanation is too brief to assess.");
      reasons.push("Ownership must be independently verified with the claimant; profile details or phone-number knowledge alone are not proof.");
      findings.push({
        entityType: "worker_claim", entityId: claim.id,
        title: (Array.isArray(claim.workers) ? claim.workers[0]?.name : claim.workers?.name) || "Worker profile claim",
        severity: "high", recommendation: "Admin verification required", reasons,
      });
    }
    const jobRows = Array.isArray(jobsResult.data) ? jobsResult.data as Array<Record<string, unknown>> : [];
    for (const job of jobRows.filter((item) => item["status"] === "pending").slice(0, 50)) {
      const reasons: string[] = [];
      if (!String(job["title"] ?? "").trim()) reasons.push("Vacancy title is missing.");
      if (!String(job["description"] ?? "").trim() || String(job["description"]).trim().length < 40) reasons.push("Vacancy description is missing or too short.");
      if (!String(job["city"] ?? "").trim()) reasons.push("Vacancy location is missing.");
      if (!String(job["category"] ?? "").trim()) reasons.push("Vacancy category is missing.");
      findings.push({
        entityType: "vacancy", entityId: String(job["id"]), title: String(job["title"] || "Untitled vacancy"),
        severity: reasons.length ? "review" : "info",
        recommendation: reasons.length ? "More information needed" : "Ready for human review",
        reasons: reasons.length ? reasons : ["Basic listing fields are present; verify employer legitimacy and inspect full details before approval."],
      });
    }
    for (const listing of listingsResult.data ?? []) {
      const reasons: string[] = [];
      if (!listing.title?.trim()) reasons.push("Listing title is missing.");
      if (!listing.city?.trim()) reasons.push("Location is missing.");
      if (!listing.description?.trim() || listing.description.trim().length < 30) reasons.push("Description is missing or unusually short.");
      if (!listing.price_label?.trim()) reasons.push("Price or pricing terms are not stated.");
      findings.push({
        entityType: "service_listing", entityId: listing.id, title: listing.title || "Untitled listing",
        severity: reasons.length ? "review" : "info",
        recommendation: reasons.length ? "More information needed" : "Ready for human review",
        reasons: reasons.length ? reasons : ["Basic listing fields are present; inspect uploaded photos and category-specific details before approval."],
      });
    }

    const runId = crypto.randomUUID();
    const runAudit = await supabaseAdmin.from("homestaff_ai_operations_log").insert({
      run_id: runId, actor_id: context.userId, operation_type: "operations_review_run",
      entity_type: "system", entity_id: null,
      severity: findings.some((finding) => finding.severity === "high") ? "high" : findings.length ? "review" : "info",
      recommendation: `${findings.length} review finding(s) generated; no record was changed.`,
      reasons: ["Read-only automated queue checks completed."], action_taken: "none",
    });
    if (runAudit.error) throw new Error("The operations review completed but its run audit could not be saved.");
    if (findings.length) {
      const inserted = await supabaseAdmin.from("homestaff_ai_operations_log").insert(
        findings.map((finding) => ({
          run_id: runId, actor_id: context.userId, operation_type: "rules_review",
          entity_type: finding.entityType, entity_id: finding.entityId,
          severity: finding.severity, recommendation: finding.recommendation,
          reasons: finding.reasons, action_taken: "none",
        })),
      );
      if (inserted.error) throw new Error("The review completed but its audit log could not be saved.");
    }
    const history = await supabaseAdmin.from("homestaff_ai_operations_log")
      .select("id,operation_type,entity_type,severity,recommendation,created_at")
      .order("created_at", { ascending: false }).limit(12);
    return {
      runId, checkedAt: new Date().toISOString(), findings,
      counts: {
        workers: workersResult.data?.length ?? 0,
        claims: claimsResult.data?.length ?? 0,
        vacancies: jobRows.filter((item) => item["status"] === "pending").length,
        serviceListings: listingsResult.data?.length ?? 0,
      },
      history: history.data ?? [],
      authority: "Read-only review and recommendations only. No listing, account, claim, payment or application was changed.",
    };
  });
