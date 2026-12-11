import { randomUUID } from "node:crypto";

const url = "https://ulcggdlxtrykvldoaong.supabase.co";
const serviceKey = process.env.STAGING_SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.STAGING_SUPABASE_PUBLISHABLE_KEY;
if (!serviceKey || !publishableKey) throw new Error("Required staging credentials are missing.");

const headers = (key, bearer = key) => ({
  apikey: key,
  Authorization: `Bearer ${bearer}`,
  "Content-Type": "application/json",
});

async function request(path, init = {}) {
  const response = await fetch(`${url}${path}`, { ...init, signal: AbortSignal.timeout(20000) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return body;
}

const created = [];
const password = `HsStage!${randomUUID()}aA9`;
const runId = randomUUID().slice(0, 8);

try {
  for (const accountType of ["worker", "employer"]) {
    const email = `homestaff-e2e-${accountType}-${runId}@example.com`;
    const user = await request("/auth/v1/admin/users", {
      method: "POST",
      headers: headers(serviceKey),
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          account_types: [accountType],
          account_type: accountType,
          homestaff_test_account: true,
        },
      }),
    });
    if (!user.id) throw new Error(`Supabase did not return a user ID for the ${accountType} test account.`);
    created.push(user.id);

    const session = await request("/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: headers(publishableKey, publishableKey),
      body: JSON.stringify({ email, password }),
    });
    if (!session.access_token || session.user?.id !== user.id) {
      throw new Error(`Password sign-in did not return the expected ${accountType} session.`);
    }

    const verified = await request("/auth/v1/user", {
      headers: headers(publishableKey, session.access_token),
    });
    if (verified.id !== user.id) throw new Error(`Authenticated user lookup failed for ${accountType}.`);
    console.log(`PASS: staging ${accountType} account created, signed in, and verified.`);
  }
} finally {
  const failures = [];
  for (const id of created.reverse()) {
    try {
      await request(`/auth/v1/admin/users/${id}`, {
        method: "DELETE",
        headers: headers(serviceKey),
      });
    } catch {
      failures.push(id);
    }
  }
  if (failures.length) {
    console.error(`Cleanup required for ${failures.length} disposable staging Auth account(s); IDs withheld.`);
    process.exitCode = 1;
  } else if (created.length) {
    console.log("PASS: all disposable staging Auth accounts were deleted.");
  }
}
