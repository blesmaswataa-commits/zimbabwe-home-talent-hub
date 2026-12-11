import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const exists = (path: string) => expect(existsSync(resolve(root, path)), path).toBe(true);

function serverFunction(source: string, name: string) {
  const start = source.indexOf("export const " + name);
  expect(start, `server function ${name} exists`).toBeGreaterThanOrEqual(0);
  const next = source.indexOf("\nexport const ", start + 1);
  return source.slice(start, next < 0 ? source.length : next);
}

function expectAuthenticated(source: string, names: string[]) {
  for (const name of names) {
    expect(serverFunction(source, name), name).toContain(".middleware([requireSupabaseAuth])");
  }
}

describe("HomeStaff feature and route coverage contracts", () => {
  it("has public pages for the core recruitment, service marketplace and information journeys", () => {
    const routes = [
      "src/routes/index.tsx", "src/routes/workers.index.tsx", "src/routes/workers.$workerId.tsx",
      "src/routes/jobs.tsx", "src/routes/jobs.$jobId.tsx", "src/routes/vacancy.tsx",
      "src/routes/vacancy.$jobId.tsx", "src/routes/register.tsx", "src/routes/registration.tsx",
      "src/routes/auth.tsx", "src/routes/search.tsx", "src/routes/shortlist.tsx",
      "src/routes/rentals.tsx", "src/routes/accommodation.tsx", "src/routes/marketplace.tsx",
      "src/routes/home-services.tsx", "src/routes/explore.tsx", "src/routes/about.tsx",
      "src/routes/how-it-works.tsx", "src/routes/pricing.tsx", "src/routes/contact.tsx",
      "src/routes/privacy.tsx", "src/routes/terms.tsx",
    ];
    routes.forEach(exists);
  });

  it("has authenticated account, employer, worker, communication and administration pages", () => {
    const routes = [
      "src/routes/_authenticated/route.tsx", "src/routes/_authenticated/account.tsx",
      "src/routes/_authenticated/profile.tsx", "src/routes/_authenticated/post-job.tsx",
      "src/routes/_authenticated/my-vacancies.tsx", "src/routes/_authenticated/applications.tsx",
      "src/routes/_authenticated/saved-jobs.tsx", "src/routes/_authenticated/history.tsx",
      "src/routes/_authenticated/inbox.tsx", "src/routes/_authenticated/interviews.tsx",
      "src/routes/_authenticated/requests.tsx", "src/routes/_authenticated/my-listings.tsx",
      "src/routes/_authenticated/billing.tsx", "src/routes/_authenticated/admin.tsx",
    ];
    routes.forEach(exists);
  });

  it("protects worker registration management, CV upload, contact access and profile claims", () => {
    const source = read("src/lib/marketplace.functions.ts");
    expectAuthenticated(source, [
      "getMyWorkerCvStatus", "uploadMyWorkerCv", "manageRegistration",
      "withdrawRegistration", "getWorkerContact", "getWorkerProfileClaims",
      "reviewWorkerProfileClaim", "startConversation", "sendChatMessage",
    ]);
    expect(source).toContain("validFile");
    expect(source).toContain("authorizeManagement");
    expect(source).toContain("admin");
  });

  it("validates worker registration fields, consent, categories and Zimbabwe phone formatting", () => {
    const source = read("src/lib/marketplace.ts");
    for (const token of ["registrationSchema", "phoneSchema", "consent: z.literal('on')", "website: z.string().max(0)", "house_manager"]) {
      expect(source + read("src/lib/workers.ts")).toContain(token);
    }
    expect(source).toContain("reference_notes");
  });

  it("protects vacancy creation, employer applications and moderation operations", () => {
    const source = read("src/lib/job-posts.functions.ts");
    expectAuthenticated(source, ["createJobPost"]);
    expect(source).toContain("homestaff_create_job_post");
    expect(source).toContain("employer_id");
    expect(source).toContain("status");
    exists("src/routes/_authenticated/applications.tsx");
    exists("src/routes/_authenticated/my-vacancies.tsx");
  });

  it("protects service listing creation, owner requests, contact and moderation", () => {
    const source = read("src/lib/service-listings.functions.ts");
    expectAuthenticated(source, [
      "submitServiceListing", "getMyServiceListings", "getAdminServiceListings",
      "moderateServiceListing", "getServiceListingContact", "createServiceListingRequest",
      "getMyServiceListingRequests", "respondToServiceListingRequest", "cancelServiceListingRequest",
      "getAdminServiceListingRequests",
    ]);
    for (const category of ['"property"', '"accommodation"', '"marketplace"', '"home_service"']) {
      expect(source).toContain(category);
    }
    expect(source).toContain("service_listing_private");
  });

  it("protects private messaging and validates the sender identity on server functions", () => {
    const source = read("src/lib/marketplace.functions.ts");
    expectAuthenticated(source, ["startConversation", "sendChatMessage"]);
    expect(source).toContain("message_threads");
    expect(source).toContain("message_thread_members");
    expect(source).toContain("sender_id");
    exists("src/routes/_authenticated/inbox.tsx");
  });

  it("protects interview requests, participant actions and administrator resolution", () => {
    const source = read("src/lib/interviews.functions.ts");
    expectAuthenticated(source, [
      "requestInterview", "getEmployerInterviews", "employerInterviewAction",
      "getWorkerInterviews", "workerInterviewAction", "adminInterviewAction",
    ]);
    expect(source).toContain("employerInterview");
    expect(source).toContain("workerInterview");
    expect(source).toContain("has_role");
    const rules = read("src/lib/interviews.ts");
    expect(rules).toContain('z.enum(["video", "audio"])');
    expect(rules).toContain('["pending", "proposed", "accepted"]');
  });

  it("protects billing orders, payment submission, verification and pricing administration", () => {
    const source = read("src/lib/monetization.functions.ts");
    expectAuthenticated(source, [
      "createMonetizationOrder", "submitMonetizationPayment", "getMyMonetizationOrders",
      "getAdminMonetizationOrders", "reviewMonetizationOrder", "getMyPromotionTargets",
      "updateMonetizationProduct",
    ]);
    expect(source).toContain('payment_status: "submitted"');
    expect(source).toContain('homestaff_admin_review_monetization_order');
    expect(source).toContain("has_role");
    const atomicReview = read("supabase/migrations/20261211124150_make_monetization_review_atomic.sql");
    expect(atomicReview).toContain("for update");
    expect(atomicReview).toContain("payment_status = 'paid'");
    expect(atomicReview).toContain("verified_by = auth.uid()");
  });

  it("protects admin-only operational review, exports and AI controls", () => {
    const operations = read("src/lib/home-staff-operations.functions.ts");
    expectAuthenticated(operations, ["runHomeStaffOperations"]);
    expect(operations).toContain('_role: "admin"');
    const marketplace = read("src/lib/marketplace.functions.ts");
    expectAuthenticated(marketplace, ["getAdminData", "adminAction", "exportAdminCsv"]);
    expect(marketplace).toContain("has_role");
    const ai = read("src/lib/home-staff-ai.functions.ts");
    expectAuthenticated(ai, ["askHomeStaffAdminAI", "confirmHomeStaffAIAction", "testHomeStaffAIConnection"]);
    expect(ai).toContain("askHomeStaffAI");
    expect(ai).toContain("requireSupabaseAuth");
    expect(ai).toContain("admin_confirmed");
  });

  it("keeps public AI away from payment secrets, private records and privileged actions", () => {
    const source = read("src/lib/home-staff-ai.functions.ts");
    const publicPrompt = source.match(/const PUBLIC_SYSTEM = `([\s\S]*?)`;/)?.[1] ?? "";
    expect(publicPrompt).toContain("Never reveal, repeat, infer, or provide any EcoCash");
    expect(publicPrompt).toContain("official in-account Billing/Payments flow");
    expect(publicPrompt).toContain("Do not disclose private worker/employer information");
    expect(publicPrompt).toContain("cannot approve");
    expect(source).toContain('select("id,listing_type,title,city,suburb,price_label,description,details,photo_paths"');
    expect(source).not.toContain('select("payment_instructions,support_contact');
  });

  it("validates password exposure checks without sending plaintext passwords", () => {
    const source = read("src/lib/password-security.functions.ts");
    expect(source).toContain("prefix: z.string().regex(/^[A-F0-9]{5}$/i)");
    expect(source).toContain("suffix: z.string().regex(/^[A-F0-9]{35}$/i)");
    expect(source).toContain("api.pwnedpasswords.com/range/");
    expect(source).not.toMatch(/password:\s*z\.string/);
  });

  it("uses private storage and strict file signature checks for CVs and photos", () => {
    const source = read("src/lib/marketplace.server.ts");
    expect(source).toContain("file.size>5*1024*1024");
    expect(source).toContain("Choose a JPEG, PNG or WebP photo.");
    expect(source).toContain("Choose a PDF CV.");
    expect(source).toContain("worker-files");
    expect(source).toContain("createSignedUrl");
  });

  it("retains database RLS and opt-in public profile projection", () => {
    const migration = read("supabase/migrations/20261207150000_secure_public_profiles_and_worker_moderation.sql");
    expect(migration).toContain("add column if not exists is_public boolean not null default false");
    expect(migration).toContain("security_invoker = true, security_barrier = true");
    expect(migration).toContain("create policy \"Public profiles are visible\"");
    expect(migration).toContain("admin_moderate_worker");
    expect(migration).toContain("has_role");
  });

  it("restricts service-listing public fields and removes direct client writes to sensitive tables", () => {
    const serviceMigration = read("supabase/migrations/20261207090617_harden_service_listing_access.sql");
    expect(serviceMigration).toContain("revoke all privileges on table public.service_listing_private");
    expect(serviceMigration).toContain("grant select (");
    const contentMigration = read("supabase/migrations/20261210174211_minimize_authenticated_mutation_privileges_for_user_content.sql");
    for (const table of ["job_applications", "service_listing_requests", "message_threads", "messages", "user_notifications"]) {
      expect(contentMigration).toContain(`public.${table}`);
    }
    const serviceMonetization = read("supabase/migrations/20261210174357_remove_unused_direct_writes_from_service_and_monetization_tables.sql");
    for (const table of ["business_subscriptions", "monetization_orders", "monetization_promotions", "service_listings", "job_post_likes", "job_post_saves"]) {
      expect(serviceMonetization).toContain(`public.${table}`);
    }
  });

  it("keeps public listing categories, pricing and CSV export rules represented in tests", () => {
    const service = read("src/lib/service-listings.functions.ts");
    for (const category of ["property", "accommodation", "marketplace", "home_service"]) expect(service).toContain(category);
    const pricing = read("src/routes/pricing.tsx");
    expect(pricing).toContain("Recruitment");
    expect(pricing).toContain("Property and accommodation");
    expect(pricing).toContain("Business subscriptions");
    const csv = read("src/lib/csv.ts");
    expect(csv).toContain("FEFF");
    expect(csv).toContain("block spreadsheet formula injection");
  });

  it("requires baseline security headers and staging-only traffic checks in CI", () => {
    const workflow = read(".github/workflows/deploy-staging.yml");
    expect(workflow).toContain("homestaff-staging.blesmaswataa.workers.dev");
    expect(workflow).toContain("ulcggdlxtrykvldoaong.supabase.co");
    expect(workflow).toContain("Verify generated Worker targets staging Supabase only");
    expect(workflow).toContain("Run controlled staging traffic test");
    expect(workflow).toContain("Deploy production HomeStaff");
    const smoke = read("scripts/staging-smoke-load.mjs");
    for (const header of ["x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy"]) {
      expect(smoke).toContain(header);
    }
    expect(smoke).toContain("serverErrors5xx");
  });
});
