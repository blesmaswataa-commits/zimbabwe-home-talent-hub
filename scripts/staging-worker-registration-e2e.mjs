import { randomUUID } from "node:crypto";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const baseUrl = "https://homestaff-staging.blesmaswataa.workers.dev";
const supabaseUrl = "https://ulcggdlxtrykvldoaong.supabase.co";
const serviceKey = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.STAGING_SUPABASE_PUBLISHABLE_KEY;
if (!serviceKey || !publishableKey) throw new Error("Required staging credentials are missing.");

const runId = randomUUID().slice(0, 8);
const email = `homestaff-registration-e2e-${runId}@example.com`;
const password = `HsStage!${randomUUID()}aA9`;
const apiHeaders = (key = serviceKey, bearer = key) => ({
  apikey: key,
  Authorization: `Bearer ${bearer}`,
  "Content-Type": "application/json",
});
async function api(path, init = {}, key = serviceKey, bearer = key) {
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers: { ...apiHeaders(key, bearer), ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(20000),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Staging API request failed: ${path} (HTTP ${response.status})`);
  return body;
}

let userId;
let workerId;
let photoPath;
let browser;
try {
  const created = await api("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email, password, email_confirm: true,
      user_metadata: { account_types: ["worker"], account_type: "worker", homestaff_test_account: true },
    }),
  });
  userId = created.id;
  if (!userId) throw new Error("Staging did not create the disposable worker account.");

  const session = await api("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  }, publishableKey, publishableKey);
  if (!session.access_token || session.user?.id !== userId) throw new Error("Disposable worker sign-in failed.");

  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  const storageKey = "sb-ulcggdlxtrykvldoaong-auth-token";
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
    key: storageKey,
    value: session,
  });

  await page.goto(`${baseUrl}/register`, { waitUntil: "domcontentloaded" });
  await page.getByLabel(/Full name/i).fill("HomeStaff Automated Test Worker");
  await page.getByLabel(/Phone/i).fill("+263771000001");
  await page.getByLabel(/City/i).fill("Chitungwiza");
  await page.getByLabel(/Suburb/i).fill("St Mary's");
  await page.locator('select[name="category"]').selectOption("maid");
  await page.locator('input[name="experience"]').fill("2");
  await page.locator('input[name="salary"]').fill("180");
  await page.locator('select[name="arrangement"]').selectOption("live_out");
  await page.locator('select[name="availability"]').selectOption("immediate");
  await page.locator('textarea[name="intro"]').fill("Automated staging test profile with household cleaning experience, reliable references, and availability for a full-time role.");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5Z8AAAAASUVORK5CYII=", "base64");
  await page.locator('input[name="photo"]').setInputFiles({
    name: "homestaff-test.png", mimeType: "image/png", buffer: png,
  });
  await page.locator('input[name="consent"]').check();
  await page.getByRole("button", { name: /submit|register|create profile/i }).click();

  const privateLink = page.getByLabel("Private management link");
  await privateLink.waitFor({ state: "visible", timeout: 45000 });
  const managementUrl = await privateLink.inputValue();
  const match = /\/registration#([0-9a-f-]{36})\.([0-9a-f-]{36})$/i.exec(managementUrl);
  if (!match) throw new Error("Registration did not return a valid private management link.");
  workerId = match[1];
  photoPath = `${workerId}/photo.png`;
  console.log("PASS: worker registration submitted with a real PNG upload.");

  await page.goto(managementUrl, { waitUntil: "domcontentloaded" });
  await page.getByText("Status: pending", { exact: true }).waitFor({ state: "visible", timeout: 30000 });
  await page.getByRole("heading", { name: "HomeStaff Automated Test Worker" }).waitFor({ state: "visible" });
  console.log("PASS: private registration link opens the correct pending worker record.");
} finally {
  if (browser) await browser.close();
  if (workerId) {
    // Remove only the exact worker created in this run and only if it still belongs to this disposable user.
    const rows = await api(`/rest/v1/workers?id=eq.${workerId}&auth_user_id=eq.${userId}&select=id,photo_path`);
    if (Array.isArray(rows) && rows.length === 1) {
      photoPath = rows[0].photo_path || photoPath;
      await api("/storage/v1/object/remove/worker-files", {
        method: "POST",
        body: JSON.stringify({ prefixes: [photoPath] }),
      }).catch(() => null);
      await api(`/rest/v1/worker_private?worker_id=eq.${workerId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      await api(`/rest/v1/workers?id=eq.${workerId}&auth_user_id=eq.${userId}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    } else {
      console.error("Cleanup safety check could not uniquely identify the test-owned worker row; worker row was not deleted.");
      process.exitCode = 1;
    }
  }
  if (userId) {
    await api(`/auth/v1/admin/users/${userId}`, { method: "DELETE" });
  }
}
