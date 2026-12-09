-- Prevent NULL comparison bypasses allowing an employer or worker to act on
-- legacy interview rows that are not assigned to that account.
CREATE OR REPLACE FUNCTION public.apply_interview_action(_id uuid, _actor text, _actor_id uuid, _action text, _payload jsonb DEFAULT '{}'::jsonb)
RETURNS public.interview_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
 r public.interview_requests;
 start_time timestamptz;
 mins integer;
BEGIN
 IF coalesce(auth.role(),'') <> 'service_role' THEN
   IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
   IF _actor='admin' THEN
     IF _actor_id IS DISTINCT FROM auth.uid() OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
   ELSIF _actor='employer' THEN
     IF _actor_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Employer identity mismatch'; END IF;
   ELSIF _actor='worker' THEN
     IF NOT EXISTS(SELECT 1 FROM public.workers w WHERE w.id=_actor_id AND w.auth_user_id=auth.uid() AND w.status='approved') THEN RAISE EXCEPTION 'Worker identity mismatch'; END IF;
   ELSE RAISE EXCEPTION 'Interview access denied'; END IF;
 END IF;
 IF _actor NOT IN ('admin','employer','worker') THEN RAISE EXCEPTION 'Interview access denied'; END IF;
 SELECT * INTO r FROM public.interview_requests WHERE id=_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Interview not found'; END IF;
 IF coalesce(auth.role(),'') <> 'service_role' THEN
   IF _actor='employer' AND r.employer_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Interview access denied'; END IF;
   IF _actor='worker' AND r.worker_id IS DISTINCT FROM _actor_id THEN RAISE EXCEPTION 'Interview access denied'; END IF;
 END IF;
 IF _actor='admin' AND _action NOT IN ('admin_cancel','admin_resolve') THEN RAISE EXCEPTION 'Admin action not allowed'; END IF;
 IF _actor<>'admin' AND _action IN ('admin_cancel','admin_resolve') THEN RAISE EXCEPTION 'Admin access required'; END IF;
 IF _action IN ('accept','decline') THEN
   IF NOT ((r.status='pending' AND _actor='worker') OR (r.status='proposed' AND r.proposed_by<>_actor)) THEN RAISE EXCEPTION 'This response is no longer available'; END IF;
   IF r.starts_at IS NULL OR r.starts_at<=now() THEN RAISE EXCEPTION 'Propose a future time first'; END IF;
   IF _action='accept' THEN r.status='accepted';r.accepted_at=now(); ELSE r.status='declined'; END IF;
 ELSIF _action='propose' THEN
   IF r.status NOT IN ('pending','proposed','accepted') OR r.starts_at<=now() THEN RAISE EXCEPTION 'This interview cannot be rescheduled'; END IF;
   start_time:=(_payload->>'starts_at')::timestamptz; mins:=(_payload->>'duration_minutes')::integer;
   IF start_time IS NULL OR start_time<=now() OR mins NOT IN (15,30,60) THEN RAISE EXCEPTION 'Invalid schedule'; END IF;
   r.starts_at=start_time;r.preferred_date=(start_time AT TIME ZONE 'Africa/Harare')::date;r.duration_minutes=mins;r.status='proposed';r.proposed_by=_actor;r.accepted_at=NULL;
 ELSIF _action IN ('cancel','admin_cancel') THEN
   IF r.status NOT IN ('pending','proposed','accepted','new','contacted') THEN RAISE EXCEPTION 'This interview cannot be cancelled'; END IF;
   r.status='cancelled';r.cancelled_at=now();
 ELSIF _action='outcome' THEN
   IF _actor<>'employer' OR r.status NOT IN ('accepted','completed') OR r.starts_at IS NULL OR now()<r.starts_at+(r.duration_minutes*interval '1 minute') THEN RAISE EXCEPTION 'Outcome is available to the employer after the interview ends'; END IF;
   IF (_payload->>'outcome') NOT IN ('hired','not_hired','no_show') THEN RAISE EXCEPTION 'Invalid outcome'; END IF;
   r.status='completed';r.completed_at=coalesce(r.completed_at,now());r.outcome=_payload->>'outcome';r.outcome_notes=left(coalesce(_payload->>'notes',''),1500);
 ELSIF _action='report' THEN
   IF length(trim(coalesce(_payload->>'reason','')))<10 THEN RAISE EXCEPTION 'Describe the abuse'; END IF;
   r.report_reason=left(_payload->>'reason',2000);r.reported_at=now();r.reported_by=_actor;r.report_resolved_at=NULL;
 ELSIF _action='admin_resolve' THEN
   IF r.reported_at IS NULL THEN RAISE EXCEPTION 'No report to resolve'; END IF;
   r.report_resolved_at=now();
 ELSE RAISE EXCEPTION 'Invalid interview action'; END IF;
 UPDATE public.interview_requests SET status=r.status,starts_at=r.starts_at,preferred_date=r.preferred_date,duration_minutes=r.duration_minutes,
 proposed_by=r.proposed_by,accepted_at=r.accepted_at,cancelled_at=r.cancelled_at,completed_at=r.completed_at,outcome=r.outcome,
 outcome_notes=r.outcome_notes,report_reason=r.report_reason,reported_at=r.reported_at,reported_by=r.reported_by,
 report_resolved_at=r.report_resolved_at,revision=revision+1,updated_at=now() WHERE id=_id RETURNING * INTO r;
 INSERT INTO public.interview_events(interview_id,actor_type,kind,note)
 VALUES(_id,_actor,_action,CASE WHEN _action='report' THEN left(_payload->>'reason',2000) WHEN _actor='admin' THEN left(coalesce(_payload->>'notes',''),1500) ELSE '' END);
 RETURN r;
END;
$function$;
