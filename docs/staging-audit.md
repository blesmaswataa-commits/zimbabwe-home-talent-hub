# HomeStaff Zimbabwe — staging audit notes

## Scope and limitations

This is a source-level review of `homestaff-staging`, including repository guidance, routing and shared UI, worker search and registration, selected server handlers and Supabase migrations, automated tests, and staging workflows. It is not a penetration test, live-browser/device-lab assessment, or certification of every deployed database policy and route.

## Current quality gates

The `.github/workflows/staging-tests.yml` workflow runs only for pushes and pull requests targeting `homestaff-staging`. It installs the locked Bun dependencies, runs ESLint with the existing Prettier-rule override, builds the application first to generate route types, runs Vitest, and then runs `tsc --noEmit` as a **non-blocking diagnostic** while legacy TypeScript errors are being resolved. A successful workflow therefore does not mean TypeScript is error-free.

The separate staging deployment workflow runs tests and a production build, verifies that the generated Worker targets the staging Supabase project, deploys the staging Worker, and performs a controlled staging traffic check. Production and the `main` branch are outside this workflow's deployment scope.

## Prioritized follow-up

### P0 — Reduce the TypeScript baseline

The TypeScript diagnostic currently reports a large existing set of errors, including route/search parameter typing, index-signature property access, null-safety, model/test fixture mismatches, and Vite/Nitro configuration typing. Resolve these in small, reviewed batches. Do not weaken strict compiler settings or make the diagnostic blocking until the baseline is genuinely clean.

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

- Worker CV and other private registration files use a private storage bucket and short-lived signed URLs; public profile media is stored separately.
- Server-side upload validation enforces size and file-signature/type checks.
- Public password-range lookups use the Have I Been Pwned k-anonymity model and are rate-limited by client IP. Password changes made directly through Supabase Auth may not pass through this application check.
- Several privileged database functions and restrictive tables still require ongoing effective-policy verification; advisor warnings should be assessed against their grants and authorization checks, not dismissed solely from source names.

## Change and verification notes

Keep all ongoing work on `homestaff-staging`. Do not merge to or deploy from `main` or production without explicit authorization. Record actual CI and staging deployment outcomes against their corresponding commit; do not describe a non-blocking TypeScript diagnostic as a passing type check.
