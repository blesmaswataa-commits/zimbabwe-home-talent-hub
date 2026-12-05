-- Defense-in-depth permissions for the public API.
-- Row-level security policies remain the primary row access controls.

-- Client roles cannot insert or delete marketplace records directly.
REVOKE INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;

-- Admin dashboard updates that intentionally use the authenticated client.
-- Existing RLS policies enforce the admin role at row level.
GRANT UPDATE ON TABLE
  public.workers,
  public.worker_private,
  public.business_settings,
  public.inbox,
  public.interview_requests
TO authenticated;

-- The submission throttle is an internal server-only table.
DROP POLICY IF EXISTS "No client access to submission limits" ON public.submission_limits;
CREATE POLICY "No client access to submission limits"
  ON public.submission_limits
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

COMMENT ON TABLE public.submission_limits IS
  'Internal server-only rate-limit counters. Client roles are denied by RLS; service-role server functions manage rows.';

-- Only worker listings and public business settings are anonymously readable.
REVOKE SELECT ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON TABLE public.workers, public.business_settings TO anon;
