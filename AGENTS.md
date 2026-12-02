<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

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
