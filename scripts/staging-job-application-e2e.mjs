import { randomUUID } from "node:crypto";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const baseUrl = "https://homestaff-staging.blesmaswataa.workers.dev";
const supabaseUrl = "https://ulcggdlxtrykvldoaong.supabase.co";
const serviceKey = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.STAGING_SUPABASE_PUBLISHABLE_KEY;
if (!serviceKey || !publishableKey) throw new Error("Required staging credentials are missing.");

const suffix = randomUUID().slice(0, 8);
const workerEmail = `homestaff-apply-worker-${suffix}@example.com`;
const employerEmail = `homestaff-apply-employer-${suffix}@example.com`;
const workerPassword = `HsStage!${randomUUID()}aA9`;
const employerPassword = `HsStage!${randomUUID()}aA9`;
const title = `Staging Application Journey ${suffix}`;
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

let workerId;
let employerId;
let jobId;
let applicationId;
let browser;
try {
  workerId = await createUser(workerEmail, workerPassword, "worker");
  employerId = await createUser(employerEmail, employerPassword, "employer");
  await api("/rest/v1/homestaff_profiles?on_conflict=user_id", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: employerId, display_name: "HomeStaff Application Test Employer",
      account_types: ["employer"], phone: "+263771000005",
      city: "Chitungwiza", suburb: "St Mary's", is_public: false,
    }),
  });

  const created = await api("/rest/v1/rpc/homestaff_create_job_post", {
    method: "POST",
    body: JSON.stringify({
      _employer_id: employerId, _title: title, _category: "maid",
      _city: "Chitungwiza", _suburb: "St Mary's", _salary_min: 160,
      _salary_max: 210, _salary_currency: "USD", _arrangement: "live_out",
      _employment_type: "full_time",
      _description: "A disposable staging vacancy for verifying the worker application and employer applicant-management journey. No real applicants are being recruited.",
      _requirements: "Automated staging verification only.", _application_deadline: null,
    }),
  });
  jobId = typeof created === "string" ? created : created?.id;
  if (!jobId) throw new Error("Could not create the disposable vacancy.");
  await api("/rest/v1/rpc/homestaff_moderate_job_post", {
    method: "POST", body: JSON.stringify({ _job_id: jobId, _status: "approved", _admin_note: "Automated staging test approval." }),
  });

  const workerSession = await signIn(workerEmail, workerPassword, workerId);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(25000);
  const browserDiagnostics = [];
  page.on("console", (message) => { if (message.type() === "error") browserDiagnostics.push(`console: ${message.text()}`); });
  page.on("pageerror", (error) => browserDiagnostics.push(`pageerror: ${error.message}`));
  page.on("requestfailed", (request) => browserDiagnostics.push(`requestfailed: ${request.method()} ${request.url()} ${request.failure()?.errorText ?? ""}`));
  page.on("response", (response) => { if (response.status() >= 400) browserDiagnostics.push(`http ${response.status()}: ${response.request().method()} ${response.url()}`); });
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: "sb-ulcggdlxtrykvldoaong-auth-token", value: workerSession,
  });
  await page.goto(`${baseUrl}/vacancy?jobId=${jobId}`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: title }).waitFor({ state: "visible", timeout: 30000 });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => undefined);
  await page.getByRole("button", { name: "Submit application" }).waitFor({ state: "visible", timeout: 15000 });
  await page.getByPlaceholder(/Introduce yourself and briefly explain why you are suitable/i)
    .fill("I am applying for this household role and have relevant cleaning experience, reliable references and immediate availability.");
  await page.getByRole("button", { name: "Submit application" }).click();
  const submissionOutcome = await Promise.race([
    page.getByRole("status").filter({ hasText: /application has been submitted/i }).waitFor({ state: "visible", timeout: 30000 }).then(() => "success"),
    page.getByRole("alert").waitFor({ state: "visible", timeout: 30000 }).then(async () => "error: " + (await page.getByRole("alert").allTextContents()).join(" ").trim()),
  ]).catch(async (error) => {
    const body = (await page.locator("body").innerText().catch(() => "")).slice(-5000);
    throw new Error(`Worker application submission outcome timed out: ${error.message}; body=${body}; diagnostics=${browserDiagnostics.join(" | ")}`);
  });
  if (submissionOutcome !== "success") throw new Error(`Worker application submission failed: ${submissionOutcome}; diagnostics=${browserDiagnostics.join(" | ")}`);

  const applications = await api(`/rest/v1/job_applications?job_id=eq.${jobId}&applicant_id=eq.${workerId}&select=id,status,cover_message`);
  if (!Array.isArray(applications) || applications.length !== 1 || applications[0].status !== "submitted") {
    throw new Error("Worker application was not saved with the expected submitted status.");
  }
  applicationId = applications[0].id;
  console.log("PASS: signed-in worker applied to the approved vacancy through the live detail page.");

  const employerSession = await signIn(employerEmail, employerPassword, employerId);
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: "sb-ulcggdlxtrykvldoaong-auth-token", value: employerSession,
  });
  await page.goto(`${baseUrl}/applications`, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => undefined);
  const applicationCard = page.locator("article").filter({ hasText: title });
  await applicationCard.waitFor({ state: "visible", timeout: 30000 });
  await applicationCard.locator('select[name="status"]').selectOption("shortlisted");
  await applicationCard.locator('textarea[name="employer_note"]').fill("Thank you. We would like to shortlist your application for the next stage.");
  await applicationCard.getByRole("button", { name: "Save update" }).click();
  await applicationCard.getByRole("status").filter({ hasText: /applicant update saved/i }).waitFor({ state: "visible", timeout: 30000 });

  const updated = await api(`/rest/v1/job_applications?id=eq.${applicationId}&select=status,employer_note`);
  if (!Array.isArray(updated) || updated[0]?.status !== "shortlisted" || !updated[0]?.employer_note?.includes("shortlist")) {
    throw new Error("Employer applicant status or note was not saved.");
  }
  console.log("PASS: employer reviewed the applicant and saved a shortlisted status with a note.");
} finally {
  if (browser) await browser.close();
  if (jobId) {
    const apps = await api(`/rest/v1/job_applications?job_id=eq.${jobId}&select=id`).catch(() => []);
    for (const app of Array.isArray(apps) ? apps : []) {
      await api(`/rest/v1/job_notifications?application_id=eq.${app.id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    }
    await api(`/rest/v1/job_notifications?job_id=eq.${jobId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/rest/v1/job_applications?job_id=eq.${jobId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/rest/v1/job_posts?id=eq.${jobId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
  }
  if (employerId) {
    await api(`/rest/v1/homestaff_profiles?user_id=eq.${employerId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/auth/v1/admin/users/${employerId}`, { method: "DELETE" }).catch(() => null);
  }
  if (workerId) await api(`/auth/v1/admin/users/${workerId}`, { method: "DELETE" }).catch(() => null);
}
