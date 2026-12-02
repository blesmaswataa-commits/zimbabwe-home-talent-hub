REVOKE ALL ON public.interview_events, public.interview_notifications FROM anon,authenticated;
GRANT SELECT ON public.interview_events, public.interview_notifications TO authenticated;
GRANT ALL ON public.interview_events, public.interview_notifications TO service_role;