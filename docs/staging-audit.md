# HomeStaff Zimbabwe — staging audit notes

## Scope and limitations

This review used the source in `homestaff-staging` (head at `368e05dc8ccde092773a4e6a64cb4f2cd0ea52b6`) and focused on the project guidance, routing and shared shell, homepage, worker search, registration, server entry, selected Supabase migrations, automated tests, and staging workflows. It is a source review, not a live-browser, device-lab, penetration, database-instance, or assistive-technology assessment. Findings below should not be read as a certification that every route or runtime control has been verified.

## Prioritized improvements

### P0 — Make all staging changes pass consistent quality gates

Before this change, the dedicated staging test workflow ran the Vitest suite only. The deploy workflow separately tested and built, but neither staging workflow explicitly ran ESLint or TypeScript checking. The staging checks now run ESLint, `tsc --noEmit`, Vitest, and the production build on staging pushes and pull requests. Follow up on any existing failures and keep the deployment workflow scoped to staging.

### P1 — Complete route-by-route security and privacy verification

The inspected guidance and migrations document important safeguards: private registration media, approved-only publication, role checks, least-privilege grants, restricted RPC execution, and interview privacy. Continue verifying effective deployed RLS/storage policies, account and admin authorization, server-function input validation/rate limits, uploads, capability links, and private response projections. Review through authorized staging test accounts and non-sensitive fixtures; never expose or commit service-role credentials. This source review does not establish the live Supabase project's effective policy state.

### P1 — Reduce continuous motion cost, especially on mobile

The homepage stylesheet applies several repeating animations, including a broad selector targeting many cards, alongside dedicated tile, card, title, and hero effects. Measure scrolling, paint/compositing, and battery impact on representative lower-powered Android devices. Prefer scoped, occasional hover/focus feedback and preserve reduced-motion support; avoid changing the visual treatment without device validation.

### P1 — Validate accessibility beyond global focus styling

Global focus indicators and reduced-motion handling exist, and the worker search has a polite live region. Still audit all public and authenticated flows for a skip link, keyboard access and focus management in menus/dialogs, labels and error announcements, semantic landmarks and heading order, contrast, status updates, and touch target sizing. Verify with keyboard-only use and screen readers; automated checks are not a substitute.

### P2 — Exercise mobile layouts and key journeys

Test at narrow Android viewports and larger text sizes. Cover header navigation, search/filter URL state, worker registration and uploads, worker detail/contact, account and interview journeys, marketplace posting, and admin actions. Include loading, empty, validation, network failure, and success states. Preserve existing routes and features.

### P2 — Establish performance baselines

Measure route JavaScript, image transfer sizes and loading priority, font loading, data request waterfalls, and Core Web Vitals on staging over a constrained mobile connection. The homepage has a priority hero image and data loaders; verify below-the-fold assets are not competing with the LCP image and that route-level loading behavior remains responsive.

## Change made

- Expanded `.github/workflows/staging-tests.yml` into staging quality checks for lint, TypeScript, unit tests, and a production build. It remains scoped to `homestaff-staging` pushes and pull requests.

## Verification

The checks were added to CI but have not been run in this editing environment. Review the staging workflow run for results. No live deployment, production branch, database, or secret configuration was changed.
