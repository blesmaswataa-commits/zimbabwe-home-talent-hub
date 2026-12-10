-- PostgreSQL 17 adds MAINTAIN (VACUUM, ANALYZE, CLUSTER and REINDEX).
-- It is not filtered by RLS and is unnecessary for API users.
REVOKE MAINTAIN ON ALL TABLES IN SCHEMA public FROM authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE MAINTAIN ON TABLES FROM authenticated;

-- Profile deletion is not a client-side feature; account cleanup is server-managed.
REVOKE DELETE ON TABLE public.homestaff_profiles FROM authenticated;
