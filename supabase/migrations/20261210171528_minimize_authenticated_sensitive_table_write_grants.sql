-- Keep authenticated users limited to the operations explicitly supported by RLS.
-- These records are written by service-role server handlers or guarded SECURITY DEFINER RPCs.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.homestaff_ai_operations_log FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.job_post_views FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.service_listing_private FROM authenticated;
-- Claimants may create and read their own request; review is performed by the admin-only RPC.
REVOKE UPDATE, DELETE ON TABLE public.worker_profile_claim_requests FROM authenticated;
