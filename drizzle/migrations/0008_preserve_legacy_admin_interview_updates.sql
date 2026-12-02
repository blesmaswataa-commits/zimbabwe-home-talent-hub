CREATE OR REPLACE FUNCTION public.admin_legacy_interview_status(_id uuid,_admin uuid,_status text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.interview_requests;
BEGIN
 IF NOT public.has_role(_admin,'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
 IF _status NOT IN ('new','contacted','closed') THEN RAISE EXCEPTION 'Invalid legacy status'; END IF;
 SELECT * INTO r FROM public.interview_requests WHERE id=_id FOR UPDATE;
 IF NOT FOUND OR r.employer_id IS NOT NULL OR r.status NOT IN ('new','contacted','closed') THEN RAISE EXCEPTION 'Manage scheduled interviews through interview actions'; END IF;
 UPDATE public.interview_requests SET status=_status,revision=revision+1,updated_at=now() WHERE id=_id;
 INSERT INTO public.interview_events(interview_id,actor_type,kind) VALUES(_id,'admin','legacy_'||_status);
END $$;
REVOKE ALL ON FUNCTION public.admin_legacy_interview_status(uuid,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.admin_legacy_interview_status(uuid,uuid,text) TO service_role;