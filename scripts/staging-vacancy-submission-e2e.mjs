import { randomUUID } from "node:crypto";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const baseUrl = "https://homestaff-staging.blesmaswataa.workers.dev";
const supabaseUrl = "https://ulcggdlxtrykvldoaong.supabase.co";
const serviceKey = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.STAGING_SUPABASE_PUBLISHABLE_KEY;
if (!serviceKey || !publishableKey) throw new Error("Required staging credentials are missing.");
const runId = randomUUID().slice(0, 8);
const email = `homestaff-vacancy-e2e-${runId}@example.com`;
const password = `HsStage!${randomUUID()}aA9`;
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

let userId;
let jobId;
let browser;
try {
  const user = await api("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email, password, email_confirm: true,
      user_metadata: { account_types: ["employer"], account_type: "employer", homestaff_test_account: true },
    }),
  });
  userId = user.id;
  if (!userId) throw new Error("Could not create the disposable employer account.");

  await api("/rest/v1/homestaff_profiles?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      user_id: userId, display_name: "HomeStaff Test Employer",
      account_types: ["employer"], phone: "+263771000002",
      city: "Chitungwiza", suburb: "St Mary's", is_public: false,
    }),
  });

  const session = await api("/auth/v1/token?grant_type=password", {
    method: "POST", body: JSON.stringify({ email, password }),
  }, publishableKey, publishableKey);
  if (!session.access_token || session.user?.id !== userId) throw new Error("Employer sign-in failed.");

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: "sb-ulcggdlxtrykvldoaong-auth-token", value: session,
  });
  await page.goto(`${baseUrl}/post-job`, { waitUntil: "domcontentloaded" });
  await page.getByLabel("Job title").fill("Staging Test Household Assistant");
  await page.locator('select[name="category"]').selectOption("maid");
  await page.locator('input[name="city"]').fill("Chitungwiza");
  await page.locator('input[name="suburb"]').fill("St Mary's");
  await page.locator('select[name="arrangement"]').selectOption("live_out");
  await page.locator('textarea[name="description"]').fill("A temporary staging vacancy used to verify employer posting, moderation status and secure ownership. No real applicants are being recruited.");
  await page.locator('textarea[name="requirements"]').fill("Disposable automated test listing only.");
  await page.getByRole("button", { name: "Submit vacancy for approval" }).click();
  await page.getByRole("heading", { name: "Vacancy submitted for review" }).waitFor({ state: "visible", timeout: 45000 });

  const jobs = await api(`/rest/v1/job_posts?employer_id=eq.${userId}&title=eq.Staging%20Test%20Household%20Assistant&select=id,status,title`);
  jobId = Array.isArray(jobs) && jobs.length === 1 ? jobs[0].id : undefined;
  if (!Array.isArray(jobs) || jobs.length !== 1 || jobs[0].status !== "pending") {
    throw new Error("Vacancy submission did not create exactly one pending employer-owned vacancy.");
  }
  jobId = jobs[0].id;
  console.log("PASS: employer submitted a vacancy through the live HomeStaff form.");
  console.log("PASS: vacancy was saved as pending and linked to the signed-in employer.");
} finally {
  if (browser) await browser.close();
  if (userId) {
    const ownedTestJobs = await api(`/rest/v1/job_posts?employer_id=eq.${userId}&title=eq.Staging%20Test%20Household%20Assistant&select=id`).catch(() => []);
    for (const row of Array.isArray(ownedTestJobs) ? ownedTestJobs : []) {
      await api(`/rest/v1/job_posts?id=eq.${row.id}&employer_id=eq.${userId}`, {
        method: "DELETE", headers: { Prefer: "return=minimal" },
      });
    }
  }
  if (userId) {
    await api(`/rest/v1/homestaff_profiles?user_id=eq.${userId}`, {
      method: "DELETE", headers: { Prefer: "return=minimal" },
    }).catch(() => null);
    await api(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
  }
}
