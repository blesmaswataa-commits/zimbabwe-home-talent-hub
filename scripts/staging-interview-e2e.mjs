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
async function request(path, init = {}, key = serviceKey, bearer = key) {
  const response = await fetch(`${url}${path}`, {
    ...init,
    headers: { ...headers(key, bearer), ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(20000),
  });
  const body = await response.json().catch(() => null);
  return { response, body };
}
async function required(path, init = {}, key = serviceKey, bearer = key) {
  const { response, body } = await request(path, init, key, bearer);
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return body;
}
async function createUser(email, password, type) {
  const user = await required("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email, password, email_confirm: true,
      user_metadata: { account_types: [type], account_type: type, homestaff_test_account: true },
    }),
  });
  if (!user.id) throw new Error(`Could not create disposable ${type} account.`);
  createdUsers.push(user.id);
  return user.id;
}
async function signIn(email, password, expectedId) {
  const session = await required("/auth/v1/token?grant_type=password", {
    method: "POST", body: JSON.stringify({ email, password }),
  }, publishableKey, publishableKey);
  if (!session.access_token || session.user?.id !== expectedId) throw new Error("Disposable account sign-in failed.");
  return session.access_token;
}

const suffix = randomUUID().slice(0, 8);
const password = `HsStage!${randomUUID()}aA9`;
const createdUsers = [];
let workerId;
let interviewId;
try {
  const employerId = await createUser(`homestaff-interview-employer-${suffix}@example.com`, password, "employer");
  const outsiderId = await createUser(`homestaff-interview-outsider-${suffix}@example.com`, password, "employer");
  workerId = await createUser(`homestaff-interview-worker-${suffix}@example.com`, password, "worker");

  const employerToken = await signIn(`homestaff-interview-employer-${suffix}@example.com`, password, employerId);
  const outsiderToken = await signIn(`homestaff-interview-outsider-${suffix}@example.com`, password, outsiderId);
  const workerToken = await signIn(`homestaff-interview-worker-${suffix}@example.com`, password, workerId);

  const worker = await required("/rest/v1/workers", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      name: "HomeStaff Interview Test Worker",
      phone: "+263771000002",
      category: "maid",
      city: "Harare",
      suburb: "Staging",
      experience: 2,
      salary: 100,
      arrangement: "live_in",
      availability: "immediate",
      intro: "Disposable automated interview workflow test profile.",
      photo_path: "staging-e2e/interview-test.png",
      status: "approved",
      listing: "free",
      auth_user_id: workerId,
    }),
  });
  const workerRow = Array.isArray(worker) ? worker[0] : worker;
  if (!workerRow?.id) throw new Error("Could not create the disposable approved worker profile.");

  const startsAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  const preferredDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Harare", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(startsAt));
  const interview = await required("/rest/v1/interview_requests", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      worker_id: workerRow.id,
      employer_id: employerId,
      employer_name: "HomeStaff E2E Employer",
      contact: "",
      preferred_date: preferredDate,
      starts_at: startsAt,
      duration_minutes: 30,
      interview_type: "video",
      message: "Automated staging interview journey.",
      status: "pending",
      proposed_by: "employer",
    }),
  });
  const interviewRow = Array.isArray(interview) ? interview[0] : interview;
  interviewId = interviewRow?.id;
  if (!interviewId) throw new Error("Could not create the disposable interview request.");

  const accepted = await required("/rest/v1/rpc/apply_interview_action", {
    method: "POST",
    body: JSON.stringify({
      _id: interviewId, _actor: "worker", _actor_id: workerRow.id,
      _action: "accept", _payload: {},
    }),
  }, publishableKey, workerToken);
  if (accepted?.status !== "accepted") throw new Error("Worker acceptance did not move the interview to accepted.");
  console.log("PASS: linked worker accepted the employer's pending interview.");

  const denied = await request("/rest/v1/rpc/apply_interview_action", {
    method: "POST",
    body: JSON.stringify({
      _id: interviewId, _actor: "employer", _actor_id: outsiderId,
      _action: "cancel", _payload: {},
    }),
  }, publishableKey, outsiderToken);
  if (denied.response.ok) throw new Error("A different employer was able to modify another employer's interview.");
  console.log("PASS: a different employer was denied access to the interview.");

  const cancelled = await required("/rest/v1/rpc/apply_interview_action", {
    method: "POST",
    body: JSON.stringify({
      _id: interviewId, _actor: "employer", _actor_id: employerId,
      _action: "cancel", _payload: {},
    }),
  }, publishableKey, employerToken);
  if (cancelled?.status !== "cancelled") throw new Error("The owning employer could not cancel their accepted interview.");
  console.log("PASS: the owning employer cancelled the accepted interview.");
} finally {
  if (interviewId) {
    for (const table of ["interview_events", "interview_notifications"]) {
      await request(`/rest/v1/${table}?interview_id=eq.${interviewId}`, {
        method: "DELETE", headers: { Prefer: "return=minimal" },
      }).catch(() => null);
    }
    await request(`/rest/v1/interview_requests?id=eq.${interviewId}`, {
      method: "DELETE", headers: { Prefer: "return=minimal" },
    }).catch(() => null);
  }
  if (workerId) {
    await request(`/rest/v1/workers?auth_user_id=eq.${workerId}`, {
      method: "DELETE", headers: { Prefer: "return=minimal" },
    }).catch(() => null);
  }
  for (const id of createdUsers.reverse()) {
    await request(`/auth/v1/admin/users/${id}`, { method: "DELETE" }).catch(() => null);
  }
}
