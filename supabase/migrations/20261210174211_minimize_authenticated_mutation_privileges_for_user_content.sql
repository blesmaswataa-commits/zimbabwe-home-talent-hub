-- These mutations already pass through authenticated server functions that apply
-- per-user limits and enforce immutable participant/listing identities.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.job_applications FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.service_listing_requests FROM authenticated;

-- Conversation creation and message delivery are server-side; members may only
-- advance their own read cursor.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.message_threads FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.messages FROM authenticated;
REVOKE INSERT, DELETE ON TABLE public.message_thread_members FROM authenticated;
REVOKE UPDATE ON TABLE public.message_thread_members FROM authenticated;
GRANT UPDATE (last_read_at) ON TABLE public.message_thread_members TO authenticated;

-- Notifications are created by server-side workflows; users may only mark
-- their own notification as read.
REVOKE INSERT, DELETE ON TABLE public.user_notifications FROM authenticated;
REVOKE UPDATE ON TABLE public.user_notifications FROM authenticated;
GRANT UPDATE (read_at) ON TABLE public.user_notifications TO authenticated;

-- Remove broad direct-write policies; server-side RPCs are the supported path.
DROP POLICY IF EXISTS "Applicants can create applications" ON public.job_applications;
DROP POLICY IF EXISTS "Applicants can withdraw applications" ON public.job_applications;
DROP POLICY IF EXISTS "Employers can update applications" ON public.job_applications;
DROP POLICY IF EXISTS "Customers create requests for approved listings" ON public.service_listing_requests;
DROP POLICY IF EXISTS "Customers cancel their pending requests" ON public.service_listing_requests;
DROP POLICY IF EXISTS "Listing owners respond to requests" ON public.service_listing_requests;
