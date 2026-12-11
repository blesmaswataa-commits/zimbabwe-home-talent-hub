import { randomUUID } from "node:crypto";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const baseUrl = "https://homestaff-staging.blesmaswataa.workers.dev";
const supabaseUrl = "https://ulcggdlxtrykvldoaong.supabase.co";
const serviceKey = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.STAGING_SUPABASE_PUBLISHABLE_KEY;
if (!serviceKey || !publishableKey) throw new Error("Required staging credentials are missing.");

const suffix = randomUUID().slice(0, 8);
const workerEmail = `homestaff-worker-approval-${suffix}@example.com`;
const adminEmail = `homestaff-worker-admin-${suffix}@example.com`;
const workerPassword = `HsStage!${randomUUID()}aA9`;
const adminPassword = `HsStage!${randomUUID()}aA9`;
const workerName = `HomeStaff Approved Test Worker ${suffix}`;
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

let workerUserId;
let adminUserId;
let workerId;
let browser;
try {
  workerUserId = await createUser(workerEmail, workerPassword, "worker");
  adminUserId = await createUser(adminEmail, adminPassword, "individual");
  await api("/rest/v1/user_roles", {
    method: "POST", headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ user_id: adminUserId, role: "admin" }),
  });

  const workerSession = await signIn(workerEmail, workerPassword, workerUserId);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(25000);
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: "sb-ulcggdlxtrykvldoaong-auth-token", value: workerSession,
  });

  await page.goto(`${baseUrl}/register`, { waitUntil: "domcontentloaded" });
  await page.getByLabel(/Full name/i).fill(workerName);
  await page.getByLabel(/Phone/i).fill("+263771000004");
  await page.getByLabel(/City/i).fill("Chitungwiza");
  await page.getByLabel(/Suburb/i).fill("St Mary's");
  await page.locator('select[name="category"]').selectOption("maid");
  await page.locator('input[name="experience"]').fill("3");
  await page.locator('input[name="salary"]').fill("175");
  await page.locator('select[name="arrangement"]').selectOption("live_out");
  await page.locator('select[name="availability"]').selectOption("immediate");
  await page.locator('textarea[name="intro"]').fill("Automated approval test profile with three years of domestic cleaning experience, strong references, careful attention to detail and immediate availability for household work.");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5Z8AAAAASUVORK5CYII=", "base64");
  const pdf = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 0/Kids[]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF", "utf8");
  await page.locator('input[name="photo"]').setInputFiles({ name: "approval-test.png", mimeType: "image/png", buffer: png });
  await page.locator('input[name="cv"]').setInputFiles({ name: "approval-test.pdf", mimeType: "application/pdf", buffer: pdf });
  await page.locator('input[name="consent"]').check();
  await page.getByRole("button", { name: "Submit registration" }).click();
  const management = page.getByLabel("Private management link");
  await management.waitFor({ state: "visible", timeout: 45000 });
  const match = /\/registration#([0-9a-f-]{36})\.([0-9a-f-]{36})$/i.exec(await management.inputValue());
  if (!match) throw new Error("Worker registration did not return a valid profile identifier.");
  workerId = match[1];
  console.log("PASS: worker registered with a photo and private PDF CV.");

  const adminSession = await signIn(adminEmail, adminPassword, adminUserId);
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: "sb-ulcggdlxtrykvldoaong-auth-token", value: adminSession,
  });
  await page.goto(`${baseUrl}/admin`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Dashboard" }).waitFor({ state: "visible", timeout: 45000 });
  await page.getByRole("tab", { name: "Workers" }).click();
  await page.getByLabel("Search registrations").fill(workerName);
  const row = page.locator("div.flex.items-center.gap-3.py-4").filter({ hasText: workerName });
  await row.getByRole("button", { name: "Review" }).click();
  const panel = page.locator("#worker-review-panel");
  await panel.getByRole("button", { name: "View private CV" }).waitFor({ state: "visible" });
  await panel.getByRole("button", { name: "Approve" }).click();
  await page.getByRole("status").filter({ hasText: /saved|updated/i }).waitFor({ state: "visible", timeout: 30000 });

  const rows = await api(`/rest/v1/workers?id=eq.${workerId}&auth_user_id=eq.${workerUserId}&select=id,status`);
  if (!Array.isArray(rows) || rows.length !== 1 || rows[0].status !== "approved") {
    throw new Error("Admin did not approve the exact test-owned worker profile.");
  }
  console.log("PASS: administrator reviewed the private CV and approved the worker.");

  await page.goto(`${baseUrl}/workers`, { waitUntil: "domcontentloaded" });
  await page.getByText(workerName, { exact: true }).waitFor({ state: "visible", timeout: 30000 });
  console.log("PASS: approved worker appeared in the public worker directory.");
} finally {
  if (browser) await browser.close();
  if (workerId) {
    const rows = await api(`/rest/v1/workers?id=eq.${workerId}&auth_user_id=eq.${workerUserId}&select=id,photo_path`).catch(() => []);
    const photoPath = Array.isArray(rows) && rows[0]?.photo_path ? rows[0].photo_path : `${workerId}/photo.png`;
    await api("/storage/v1/object/remove/worker-files", {
      method: "POST", body: JSON.stringify({ prefixes: [photoPath, `${workerId}/cv.pdf`] }),
    }).catch(() => null);
    await api(`/rest/v1/worker_private?worker_id=eq.${workerId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/rest/v1/workers?id=eq.${workerId}&auth_user_id=eq.${workerUserId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
  }
  if (adminUserId) {
    await api(`/rest/v1/user_roles?user_id=eq.${adminUserId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/auth/v1/admin/users/${adminUserId}`, { method: "DELETE" }).catch(() => null);
  }
  if (workerUserId) {
    await api(`/rest/v1/homestaff_profiles?user_id=eq.${workerUserId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => null);
    await api(`/auth/v1/admin/users/${workerUserId}`, { method: "DELETE" }).catch(() => null);
  }
}
