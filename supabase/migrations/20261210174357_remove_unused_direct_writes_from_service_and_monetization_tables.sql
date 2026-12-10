-- These tables are mutated only by server-side service-role functions or trusted
-- database triggers. Authenticated clients retain read policies where required.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.business_subscriptions FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.interview_events FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.interview_notifications FROM authenticated;
REVOKE INSERT, DELETE ON TABLE public.job_notifications FROM authenticated;
REVOKE UPDATE ON TABLE public.job_notifications FROM authenticated;
GRANT UPDATE (read_at) ON TABLE public.job_notifications TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.monetization_orders FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.monetization_promotions FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.user_roles FROM authenticated;

-- Listing creation and edits go through validated, rate-limited server functions.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.service_listings FROM authenticated;
DROP POLICY IF EXISTS "Owners can create pending service listings" ON public.service_listings;
DROP POLICY IF EXISTS "Owners can edit unmoderated service listings" ON public.service_listings;

-- Likes and saves are toggled through identity-checked server RPCs. Keep read-only
-- access to a user's own rows for compatibility with safe client-side reads.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.job_post_likes FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.job_post_saves FROM authenticated;
DROP POLICY IF EXISTS "Users manage own likes" ON public.job_post_likes;
DROP POLICY IF EXISTS "Users manage own saved jobs" ON public.job_post_saves;
CREATE POLICY "Users read own likes" ON public.job_post_likes
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Users read own saved jobs" ON public.job_post_saves
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
