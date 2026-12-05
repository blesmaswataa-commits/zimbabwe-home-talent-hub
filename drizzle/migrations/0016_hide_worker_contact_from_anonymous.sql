-- Public browsing is limited to approved profile fields.
-- Phone numbers and account ownership identifiers are not available to anonymous API clients.
REVOKE SELECT ON TABLE public.workers FROM anon;
GRANT SELECT (
  id, name, category, city, suburb, experience, salary, arrangement,
  availability, intro, photo_path, status, listing, boost_expires_at, created_at
) ON TABLE public.workers TO anon;
