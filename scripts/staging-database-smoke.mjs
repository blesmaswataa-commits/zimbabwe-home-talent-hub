const base = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!base || new URL(base).hostname !== "ulcggdlxtrykvldoaong.supabase.co") {
  throw new Error("Refusing database smoke test: SUPABASE_URL must target the isolated HomeStaff staging project.");
}
if (!key || !key.startsWith("sb_publishable_")) {
  throw new Error("SUPABASE_PUBLISHABLE_KEY must be the staging publishable key.");
}

const headers = { apikey: key, accept: "application/json" };
const publicChecks = [
  ["approved worker profiles", "/rest/v1/workers?select=id,name,category,city,status&status=eq.approved&limit=1"],
  ["approved vacancies", "/rest/v1/job_posts?select=id,title,category,city,status&status=eq.approved&limit=1"],
  ["approved service listings", "/rest/v1/service_listings?select=id,listing_type,title,city,status&status=eq.approved&limit=1"],
  ["opt-in public account profiles", "/rest/v1/homestaff_public_profiles?select=user_id,display_name,account_types,city,suburb&limit=1"],
  ["public monetization products", "/rest/v1/monetization_products?select=id,product_code,name,price,currency,is_active&is_active=eq.true&limit=1"],
];
const privateChecks = [
  ["worker private records", "/rest/v1/worker_private?select=worker_id&limit=1"],
  ["private service listing contacts", "/rest/v1/service_listing_private?select=listing_id&limit=1"],
  ["payment orders", "/rest/v1/monetization_orders?select=id&limit=1"],
  ["private messages", "/rest/v1/messages?select=id&limit=1"],
  ["message threads", "/rest/v1/message_threads?select=id&limit=1"],
  ["user roles", "/rest/v1/user_roles?select=user_id&limit=1"],
  ["worker moderation audit", "/rest/v1/worker_moderation_events?select=id&limit=1"],
  ["job applications", "/rest/v1/job_applications?select=id&limit=1"],
];

const privilegedRpcChecks = [
  ["worker moderation RPC", "/rest/v1/rpc/admin_moderate_worker", { _worker_id: "00000000-0000-4000-8000-000000000000", _new_status: "approved", _note: "Unauthorised staging security probe." }],
  ["legacy payment decision RPC", "/rest/v1/rpc/decide_payment", { _id: "00000000-0000-4000-8000-000000000000", _confirm: false }],
  ["boost termination RPC", "/rest/v1/rpc/end_boost", { _worker: "00000000-0000-4000-8000-000000000000" }],
  ["worker profile claim review RPC", "/rest/v1/rpc/homestaff_review_worker_profile_claim", { _claim_id: "00000000-0000-4000-8000-000000000000", _decision: "rejected", _admin_note: "Unauthorised staging security probe." }],
  ["role-check RPC", "/rest/v1/rpc/has_role", { _user_id: "00000000-0000-4000-8000-000000000000", _role: "admin" }],
];

const failures = [];
const results = [];
async function checkPublic([label, path]) {
  const response = await fetch(new URL(path, base), { headers, signal: AbortSignal.timeout(12000) });
  const body = await response.text();
  let data;
  try { data = JSON.parse(body); } catch { data = body; }
  if (response.status !== 200 || !Array.isArray(data)) {
    failures.push({ label, expected: "HTTP 200 JSON array", actual: response.status });
  }
  results.push({ label, access: "public", status: response.status, rowsReturned: Array.isArray(data) ? data.length : null });
}
async function checkPrivate([label, path]) {
  const response = await fetch(new URL(path, base), { headers, signal: AbortSignal.timeout(12000) });
  const body = await response.text();
  if (![401, 403].includes(response.status)) {
    failures.push({ label, expected: "HTTP 401 or 403", actual: response.status, body: body.slice(0, 160) });
  }
  results.push({ label, access: "private", status: response.status });
}

async function checkPrivilegedRpc([label, path, payload]) {
  const response = await fetch(new URL(path, base), {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12000),
  });
  const body = await response.text();
  if (![401, 403].includes(response.status)) {
    failures.push({ label, expected: "HTTP 401 or 403", actual: response.status, body: body.slice(0, 160) });
  }
  results.push({ label, access: "privileged RPC", status: response.status });
}
async function checkPrivateStorage(bucket) {
  const response = await fetch(new URL("/storage/v1/object/list/" + bucket, base), {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ prefix: "", limit: 10, offset: 0, sortBy: { column: "name", order: "asc" } }),
    signal: AbortSignal.timeout(12000),
  });
  const body = await response.text();
  let data;
  try { data = JSON.parse(body); } catch { data = body; }
  const denied = [401, 403].includes(response.status);
  const safelyEmpty = response.status === 200 && Array.isArray(data) && data.length === 0;
  if (!denied && !safelyEmpty) {
    failures.push({ label: "private " + bucket + " bucket listing", expected: "denied or empty visible object list", actual: response.status, visibleObjects: Array.isArray(data) ? data.length : null });
  }
  results.push({ label: "private " + bucket + " bucket listing", access: "private storage", status: response.status, visibleObjects: Array.isArray(data) ? data.length : null });
}

await Promise.all(publicChecks.map(checkPublic));
await Promise.all(privateChecks.map(checkPrivate));
await Promise.all(privilegedRpcChecks.map(checkPrivilegedRpc));
await Promise.all([checkPrivateStorage("worker-files"), checkPrivateStorage("service-listing-media")]);
const summary = {
  project: new URL(base).hostname,
  publicReadChecks: publicChecks.length,
  privateAccessDenialChecks: privateChecks.length,
  privilegedRpcDenialChecks: privilegedRpcChecks.length,
  privateStorageDenialChecks: 2,
  passed: results.length - failures.length,
  failed: failures.length,
  results,
  failures,
};
console.log(JSON.stringify(summary, null, 2));
if (failures.length) process.exit(1);
