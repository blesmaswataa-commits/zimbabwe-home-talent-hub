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

## Production-only follow-up — not yet applied

The production project is materially behind staging and must not receive the staging build until its schema is migrated and verified. Read-only checks found that production still lacks the `homestaff_profiles.is_public` opt-in column/policy, has broader authenticated write grants and `MAINTAIN` access on 11 tables, and has four exposed SECURITY DEFINER functions using `search_path=public`. Its advisor also reports three RLS-enabled tables with no policies (default-deny today). The production `main` branch lacks the HIBP password-check implementation and `public/_headers`; its current Worker asset configuration has no security headers. No production changes have been made. A separate, explicitly approved migration and deployment is required.

## Change and verification notes

Keep all ongoing work on `homestaff-staging`. Do not merge to or deploy from `main` or production without explicit authorization. Record actual CI and staging deployment outcomes against their corresponding commit; do not describe a non-blocking TypeScript diagnostic as a passing type check.
