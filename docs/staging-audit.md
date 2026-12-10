# HomeStaff Zimbabwe — staging audit notes

## Scope and limitations

This is a source-level review of `homestaff-staging`, including repository guidance, routing and shared UI, worker search and registration, selected server handlers and Supabase migrations, automated tests, and staging workflows. It is not a penetration test, live-browser/device-lab assessment, or certification of every deployed database policy and route.

## Current quality gates

The `.github/workflows/staging-tests.yml` workflow runs only for pushes and pull requests targeting `homestaff-staging`. It installs the locked Bun dependencies, runs ESLint with the existing Prettier-rule override, builds the application first to generate route types, runs Vitest, and then runs `tsc --noEmit` as a **blocking strict TypeScript check**. The staging baseline was reduced from 328 diagnostics to zero. The strict blocking check passed on commit `ebc362c95177e0cefcfb4e321243378992ae23e1`.

The separate staging deployment workflow runs tests and a production build, verifies that the generated Worker targets the staging Supabase project, deploys the staging Worker, and performs a controlled staging traffic check. The traffic check warms each public route before measuring steady-state latency, reports per-route latency, checks security headers, and verifies that the UptimeIO webhook rejects unauthenticated POST requests. The latest run measured 67 requests (plus 8 warmups): all HTTP 200, p95 1.418 seconds, zero failed requests, zero 5xx responses, and no missing security headers. The webhook returned 405 for GET and 401 for unauthenticated POST. Production and the `main` branch are outside this workflow's deployment scope.

## Prioritized follow-up

### P0 — Keep the TypeScript baseline clean

The strict TypeScript baseline is now clean. The CI workflow makes `bunx tsc --noEmit` a blocking quality gate. Keep compiler strictness enabled and fix any new diagnostics rather than suppressing them or making the check non-blocking.

### P1 — Complete route-by-route security and privacy verification

Continue verifying effective staging RLS and storage policies, account and admin authorization, server-function input validation and rate limits, upload validation, capability links, and private interview projections. Use authorized staging test accounts and non-sensitive fixtures. Never expose or commit service-role credentials. Source inspection alone does not prove the live project's effective policy state.

### P1 — Reduce continuous motion cost on mobile

The homepage contains several repeating animations and broad card effects. Measure scrolling, paint/compositing, and battery impact on representative lower-powered Android devices. Prefer scoped, occasional hover/focus feedback and preserve reduced-motion support; validate visual changes on devices.

### P1 — Validate accessibility

Audit keyboard navigation, focus management in menus and dialogs, labels and form-error announcements, semantic landmarks and heading order, contrast, status announcements, and touch target sizing. Include keyboard-only and screen-reader checks; automated checks are not a substitute.

### P2 — Exercise mobile journeys

Test narrow Android viewports and larger text sizes across registration and uploads, search and filters, worker details/contact, listings, interviews, account pages, marketplace posting, and admin actions. Include loading, empty, validation, network-failure, and success states.

### P2 — Establish performance baselines

Measure route JavaScript, image transfer sizes and loading priority, font loading, data-request waterfalls, and Core Web Vitals on staging over a constrained mobile connection.

## Recent safeguards already reviewed

- Worker-generated responses receive `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and HTTPS-only HSTS headers in `src/server.ts`; Cloudflare static-asset responses receive the same headers from `public/_headers`. The staging traffic test asserts their presence on every warmed and measured route. A strict CSP is intentionally not enabled until script/style nonce compatibility is verified.

- Worker CV and other private registration files use a private storage bucket and short-lived signed URLs; public profile media is stored separately.
- The isolated staging database now has a private `service-listing-media` bucket with a 5 MB limit and JPG/PNG/WebP MIME allow-list. Production already had the same private bucket; it was not modified.
- Authenticated direct writes were removed from server-managed AI logs, job views, private listing contacts, job applications, service requests, messages/threads, subscriptions, interview events/notifications, monetization orders/promotions, role assignments, service listings, and job likes/saves. Claimants retain only own-request insert/read access; administrator decisions remain guarded by RPCs.
- Users can update only the `read_at` column on notifications and `last_read_at` on their own thread membership. Other identity, status, and content fields are not directly writable by ordinary authenticated clients.
- The PostgreSQL 17 `MAINTAIN` privilege was revoked from authenticated users on existing public tables. Default grants for future public tables, sequences, and functions created by the migration owner `postgres` were tightened; new API access must be granted explicitly.
- Server-side upload validation enforces size and file-signature/type checks.
- Public password-range lookups use the Have I Been Pwned k-anonymity model and are rate-limited by client IP. Password changes made directly through Supabase Auth may not pass through this application check.
- The staging security advisor now reports no RLS-enabled/no-policy findings. Its remaining warnings are the disabled Supabase built-in leaked-password check (the app uses the chosen HIBP k-anonymity check instead) and five authenticated-executable SECURITY DEFINER functions. Those five are not executable by `anon`, use an empty `search_path`, and have explicit administrator/own-role guards. They remain callable for the intended admin workflows; do not revoke them without replacing those workflows.

## Production security rollout — applied 2026-12-10

The user approved the production security rollout. Migration `homestaff_production_security_rollout` was applied to the production Supabase project `zmtikcuxuhvtvtcowjla`.

- Added `homestaff_profiles.is_public` with `false` as the default. The existing profile row was verified private (1 private, 0 public).
- Replaced the unrestricted public profile policy with an anonymous-only `is_public = true` policy. The public profile view is `security_invoker`, `security_barrier`, and exposes only safe profile fields.
- Added the worker moderation audit table and the guarded `admin_moderate_worker` RPC.
- Added own-request policies for worker profile claims, adapted to production's non-null empty-string `admin_note` default.
- Removed unnecessary authenticated direct-write grants from user content, messaging, service listings, notifications, and monetization tables; retained only the narrow read-cursor updates needed by users.
- Revoked PostgreSQL `MAINTAIN` from `anon` and `authenticated` on existing public tables and tightened defaults for objects created by `postgres`.
- Set the reviewed SECURITY DEFINER RPCs to an empty `search_path`. The remaining advisor warnings are intentional: Supabase's built-in leaked-password check is disabled by user choice in favor of the app's HIBP k-anonymity check; five SECURITY DEFINER functions remain callable by authenticated users because their admin/own-role guards are required by the application; two server-only tables intentionally have no client policies (default-deny).

The production Worker release is built from `homestaff-staging`, not `main`. The release job verifies the production Supabase URL, installs `SUPABASE_SERVICE_ROLE_KEY` as a Cloudflare Worker secret, runs strict lint/tests/typecheck/build, verifies the generated Worker target, deploys, and smoke-tests pages, webhook authorization, and security headers. The release job is gated by the exact commit message `Deploy production HomeStaff`.

## Change and verification notes

Keep ongoing development on `homestaff-staging`. Do not merge to or deploy from `main`. Record actual CI and production deployment outcomes against their corresponding commit; do not describe a failed or skipped release as deployed.


## Production release verification — 2026-12-10

The route-type generation order was corrected so the application build generates the TanStack Router route tree before the strict TypeScript check. The latest staging quality and deployment workflows passed on commit `17aecf1e05e1605ee4e1f06e8d9621e844e58102`. The production deployment job is being retriggered from this verified staging commit; record the final Worker version and smoke-test outcome here only after the release job completes.
