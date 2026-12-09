-- Public vacancy data and view tracking are exposed through authenticated server functions,
-- which use the service_role key. Prevent direct PostgREST RPC calls from public clients.
CREATE OR REPLACE FUNCTION public.homestaff_record_job_view(_job_id uuid, _viewer_key text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  IF _viewer_key IS NULL OR _viewer_key !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid viewer key';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.job_posts
    WHERE id = _job_id
      AND status = 'approved'
      AND (application_deadline IS NULL OR application_deadline >= current_date)
  ) THEN
    RETURN false;
  END IF;

  INSERT INTO public.job_post_views(job_id, viewer_key)
  VALUES (_job_id, _viewer_key)
  ON CONFLICT (job_id, viewer_key) DO NOTHING;

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.homestaff_record_job_view(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_record_job_view(uuid, text) TO service_role;

REVOKE ALL ON FUNCTION public.homestaff_public_job_posts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_public_job_posts() TO service_role;
