## Development and platform ownership
- GitHub is the source of truth for application code. Make changes on `homestaff-staging`; never modify `main` or production unless the owner explicitly authorizes it.
- Supabase is the source of truth for database schema, authentication, row-level security and storage. Inspect existing schema and policies before changes. Make schema changes through reviewed Supabase migrations, verify them with read-only queries and security advisors, and never edit generated ORM schema or migration artifacts by hand outside the documented Supabase workflow.
- Cloudflare is the staging and production runtime. Deploy and verify staging first. Do not deploy production without explicit owner approval.
- Keep secrets in the relevant platform secret store (Cloudflare or Supabase); never commit secret values or expose service-role credentials in browser code.
- Do not introduce paid services, plans, branches or resources without the owner's explicit approval.
- Preserve existing functionality and avoid destructive schema or data changes. Prefer additive, reversible changes with least-privilege RLS policies.


## HomeStaff Zimbabwe
- Public marketplace reads use a publishable server client and approved-only RLS; private registration data lives separately and media stays in a private bucket, because pending listings and CVs must never leak.
- Public submissions use validated, rate-limited server functions with fixed pending/free defaults; worker management uses hashed capability tokens, because the public site remains login-free.
- React Query options own marketplace and admin reads; loaders prime them, because data must render reliably on direct navigation.
- Boost expiry and confirmation are database-authoritative, atomic and admin-only; display derives expired boosts as free, because references alone are not payment proof.
- Marketplace browsing and device-local shortlists remain public; scheduled interviews require employer authentication and workers' hashed private-link capabilities, because each invitation needs an independently verified participant identity.
- Shared site UI lives in src/components/site/; why: header/footer wrap every route via __root.tsx.
- Search filters live in URL search params on /workers; why: shareable links.
- Paid boosts (featured/premium) only activate after admin-confirmed payment; why: owner requirement, no fake confirmations.
- Admin access = admin row in public.user_roles, checked via has_role(); no auto-grant on signup (bootstrap trigger removed once the owner admin existed); why: public signup must never grant privilege.
- Account pages live under src/routes/_authenticated/ (client-only gate); /auth uses existing email/password accounts, and admin functions separately check has_role(), because employer sign-in must not grant administration privileges.
- Interview transitions use a service-only row-locked database function and transactional history/notification triggers; why: stale or concurrent participant responses must not overwrite confirmation or bypass permissions.
- Interview read responses project participant-safe fields, return private outcome notes only to the owning employer and omit room credentials; why: worker notifications and admin oversight must not expose confidential assessments or private call tokens.
