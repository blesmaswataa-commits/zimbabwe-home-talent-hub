import { randomUUID } from "node:crypto";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const baseUrl = "https://homestaff-staging.blesmaswataa.workers.dev";
const supabaseUrl = "https://ulcggdlxtrykvldoaong.supabase.co";
const serviceKey = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.STAGING_SUPABASE_PUBLISHABLE_KEY;
if (!serviceKey || !publishableKey) throw new Error("Required staging credentials are missing.");

const suffix = randomUUID().slice(0, 8);
const employerEmail = `homestaff-approval-employer-${suffix}@example.com`;
const adminEmail = `homestaff-approval-admin-${suffix}@example.com`;
const employerPassword = `HsStage!${randomUUID()}aA9`;
const adminPassword = `HsStage!${randomUUID()}aA9`;
const title = `Staging Approval Test ${suffix}`;
const headers = (key = serviceKey, bearer = key) => ({
  apikey: key, Authorization: `Bearer ${bearer}`, "Content-Type": "application/json",
});
async function api(path, init = {}, key = serviceKey, bearer = key) {
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...init, headers: { ...headers(key, bearer), ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(20000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Staging API request failed: ${path} (HTTP ${response.status})`);
  return body;
}
async function createUser(email, password, type) {
  const user = await api("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email, password, email_confirm: true,
      user_metadata: { account_types: [type], account_type: type, homestaff_test_account: true },
    }),
  });
  if (!user.id) throw new Error(`Could not create disposable ${type} account.`);
  return user.id;
}
async function signIn(email, password, expectedId) {
  const session = await api("/auth/v1/token?grant_type=password", {
    method: "POST", body: JSON.stringify({ email, password }),
  }, publishableKey, publishableKey);
  if (!session.access_token || session.user?.id !== expectedId) throw new Error("Disposable account sign-in failed.");
  return session;
}

let employerId;
let adminId;
let jobId;
let browser;
try {
  employerId = await createUser(employerEmail, employerPassword, "employer");
  adminId = await createUser(adminEmail, adminPassword, "individual");

  await api("/rest/v1/homestaff_profiles?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: employerId, display_name: "HomeStaff Approval Test Employer",
      account_types: ["employer"], phone: "+263771000003",
      city: "Chitungwiza", suburb: "St Mary's", is_public: false,
    }),
  });
  await api("/rest/v1/user_roles", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ user_id: adminId, role: "admin" }),
  });

  const created = await api("/rest/v1/rpc/homestaff_create_job_post", {
    method: "POST",
    body: JSON.stringify({
      _employer_id: employerId, _title: title, _category: "maid",
      _city: "Chitungwiza", _suburb: "St Mary's", _salary_min: 150,
      _salary_max: 200, _salary_currency: "USD", _arrangement: "live_out",
      _employment_type: "full_time",
      _description: "A disposable staging vacancy to verify the HomeStaff administrator moderation workflow and public vacancy publication. No real applicants are being recruited.",
      _requirements: "Automated staging verification only.", _application_deadline: null,
    }),
  });
  jobId = typeof created === "string" ? created : created?.id;
  if (!jobId) throw new Error("The staging employer vacancy fixture could not be created.");

  const adminSession = await signIn(adminEmail, adminPassword, adminId);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(25000);
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: "sb-ulcggdlxtrykvldoaong-auth-token", value: adminSession,
  });

  await page.goto(`${baseUrl}/admin`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: /Admin dashboard/i }).waitFor({ state: "visible", timeout: 45000 });
  await page.getByRole("tab", { name: "Vacancies" }).click();
  const article = page.locator("article").filter({ hasText: title });
  await article.waitFor({ state: "visible", timeout: 30000 });
  await article.getByRole("button", { name: "Approve vacancy" }).click();
  await page.getByRole("status").filter({ hasText: /saved|updated/i }).waitFor({ state: "visible", timeout: 30000 });

  const rows = await api(`/rest/v1/job_posts?id=eq.${jobId}&select=id,status,employer_id`);
  if (!Array.isArray(rows) || rows.length !== 1 || rows[0].status !== "approved" || rows[0].employer_id !== employerId) {
    throw new Error("Admin moderation did not approve the expected employer-owned vacancy.");
  }
  console.log("PASS: disposable staging administrator approved the employer's pending vacancy.");

  await page.goto(`${baseUrl}/jobs`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: title }).waitFor({ state: "visible", timeout: 30000 });
  console.log("PASS: approved vacancy appeared on the public Find a Job page.");
} finally {
  if (browser) await browser.close();
  if (jobId) {
    await api(`/rest/v1/job_notifications?job_id=eq.${jobId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/rest/v1/job_posts?id=eq.${jobId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
  }
  if (adminId) {
    await api(`/rest/v1/user_roles?user_id=eq.${adminId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/auth/v1/admin/users/${adminId}`, { method: "DELETE" }).catch(() => null);
  }
  if (employerId) {
    await api(`/rest/v1/homestaff_profiles?user_id=eq.${employerId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/auth/v1/admin/users/${employerId}`, { method: "DELETE" }).catch(() => null);
  }
}
