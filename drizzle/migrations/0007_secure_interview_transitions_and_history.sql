CREATE TABLE public.interview_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 interview_id uuid NOT NULL REFERENCES public.interview_requests(id) ON DELETE CASCADE,
 actor_type text NOT NULL CHECK(actor_type IN ('employer','worker','admin','system')),
 kind text NOT NULL,
 note text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.interview_events TO authenticated;
GRANT ALL ON public.interview_events TO service_role;
ALTER TABLE public.interview_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employers read own interview history" ON public.interview_events FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.interview_requests i WHERE i.id=interview_id AND i.employer_id=auth.uid()));
CREATE POLICY "Admins read interview history" ON public.interview_events FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE INDEX interview_events_interview ON public.interview_events(interview_id,created_at);
ALTER TABLE public.interview_requests ADD COLUMN revision integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.apply_interview_action(_id uuid,_actor text,_actor_id uuid,_action text,_payload jsonb DEFAULT '{}'::jsonb)
RETURNS public.interview_requests LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.interview_requests; start_time timestamptz; mins integer;
BEGIN
 SELECT * INTO r FROM public.interview_requests WHERE id=_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Interview not found'; END IF;
 IF _actor='employer' AND (r.employer_id IS NULL OR r.employer_id<>_actor_id) THEN RAISE EXCEPTION 'Interview access denied';
 ELSIF _actor='worker' AND r.worker_id<>_actor_id THEN RAISE EXCEPTION 'Interview access denied';
 ELSIF _actor='admin' AND NOT public.has_role(_actor_id,'admin') THEN RAISE EXCEPTION 'Admin access required';
 ELSIF _actor NOT IN ('employer','worker','admin') THEN RAISE EXCEPTION 'Interview access denied'; END IF;
 IF _actor='admin' AND _action NOT IN ('admin_cancel','admin_resolve') THEN RAISE EXCEPTION 'Admin action not allowed'; END IF;
 IF _actor<>'admin' AND _action IN ('admin_cancel','admin_resolve') THEN RAISE EXCEPTION 'Admin access required'; END IF;
 IF _action IN ('accept','decline') THEN
  IF NOT ((r.status='pending' AND _actor='worker') OR (r.status='proposed' AND r.proposed_by<>_actor)) THEN RAISE EXCEPTION 'This response is no longer available'; END IF;
  IF r.starts_at IS NULL OR r.starts_at<=now() THEN RAISE EXCEPTION 'Propose a future time first'; END IF;
  IF _action='accept' THEN r.status='accepted';r.accepted_at=now(); ELSE r.status='declined'; END IF;
 ELSIF _action='propose' THEN
  IF r.status NOT IN ('pending','proposed','accepted') OR r.starts_at<=now() THEN RAISE EXCEPTION 'This interview cannot be rescheduled'; END IF;
  start_time:=(_payload->>'starts_at')::timestamptz;mins:=(_payload->>'duration_minutes')::integer;
  IF start_time IS NULL OR start_time<=now() OR mins IS NULL OR mins NOT IN (15,30,60) THEN RAISE EXCEPTION 'Invalid schedule'; END IF;
  r.starts_at=start_time;r.preferred_date=(start_time AT TIME ZONE 'Africa/Harare')::date;r.duration_minutes=mins;r.status='proposed';r.proposed_by=_actor;r.accepted_at=NULL;
 ELSIF _action IN ('cancel','admin_cancel') THEN
  IF r.status NOT IN ('pending','proposed','accepted','new','contacted') THEN RAISE EXCEPTION 'This interview cannot be cancelled'; END IF;
  r.status='cancelled';r.cancelled_at=now();
 ELSIF _action='outcome' THEN
  IF _actor<>'employer' OR r.status NOT IN ('accepted','completed') OR r.starts_at IS NULL OR now()<r.starts_at+(r.duration_minutes*interval '1 minute') THEN RAISE EXCEPTION 'Outcome is available to the employer after the interview ends'; END IF;
  IF (_payload->>'outcome') IS NULL OR (_payload->>'outcome') NOT IN ('hired','not_hired','no_show') THEN RAISE EXCEPTION 'Invalid outcome'; END IF;
  r.status='completed';r.completed_at=COALESCE(r.completed_at,now());r.outcome=_payload->>'outcome';r.outcome_notes=left(COALESCE(_payload->>'notes',''),1500);
 ELSIF _action='report' THEN
  IF length(trim(COALESCE(_payload->>'reason','')))<10 THEN RAISE EXCEPTION 'Describe the abuse'; END IF;
  r.report_reason=left(_payload->>'reason',2000);r.reported_at=now();r.reported_by=_actor;r.report_resolved_at=NULL;
 ELSIF _action='admin_resolve' THEN
  IF r.reported_at IS NULL THEN RAISE EXCEPTION 'No report to resolve'; END IF;r.report_resolved_at=now();
 ELSE RAISE EXCEPTION 'Invalid interview action'; END IF;
 UPDATE public.interview_requests SET status=r.status,starts_at=r.starts_at,preferred_date=r.preferred_date,duration_minutes=r.duration_minutes,proposed_by=r.proposed_by,accepted_at=r.accepted_at,cancelled_at=r.cancelled_at,completed_at=r.completed_at,outcome=r.outcome,outcome_notes=r.outcome_notes,report_reason=r.report_reason,reported_at=r.reported_at,reported_by=r.reported_by,report_resolved_at=r.report_resolved_at,revision=revision+1,updated_at=now() WHERE id=_id RETURNING * INTO r;
 INSERT INTO public.interview_events(interview_id,actor_type,kind,note) VALUES (_id,_actor,_action,CASE WHEN _action='report' THEN left(_payload->>'reason',2000) WHEN _actor='admin' THEN left(COALESCE(_payload->>'notes',''),1500) ELSE '' END);
 RETURN r;
END $$;
REVOKE ALL ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.notify_interview_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE k text; msg text;
BEGIN
 IF TG_OP='INSERT' THEN k='requested'; INSERT INTO public.interview_events(interview_id,actor_type,kind) VALUES(NEW.id,CASE WHEN NEW.employer_id IS NULL THEN 'system' ELSE 'employer' END,'requested');
 ELSIF NEW.status=OLD.status AND NEW.starts_at IS NOT DISTINCT FROM OLD.starts_at THEN RETURN NEW;
 ELSIF NEW.status='accepted' THEN k='accepted'; ELSIF NEW.status='declined' THEN k='declined'; ELSIF NEW.status='proposed' THEN k='proposed'; ELSIF NEW.status='cancelled' THEN k='cancelled'; ELSE RETURN NEW; END IF;
 msg='Interview '||k||CASE WHEN NEW.starts_at IS NULL THEN '' ELSE ' — '||to_char(NEW.starts_at AT TIME ZONE 'Africa/Harare','DD Mon YYYY HH24:MI')||' (Zimbabwe)' END;
 INSERT INTO public.interview_notifications(interview_id,recipient_type,recipient_id,kind,message,dedupe_key) VALUES(NEW.id,'worker',NEW.worker_id,k,msg,NEW.id::text||':worker:'||NEW.revision::text||':'||k) ON CONFLICT(dedupe_key) DO NOTHING;
 IF NEW.employer_id IS NOT NULL THEN INSERT INTO public.interview_notifications(interview_id,recipient_type,recipient_id,kind,message,dedupe_key) VALUES(NEW.id,'employer',NEW.employer_id,k,msg,NEW.id::text||':employer:'||NEW.revision::text||':'||k) ON CONFLICT(dedupe_key) DO NOTHING; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER notify_interview_change AFTER INSERT OR UPDATE ON public.interview_requests FOR EACH ROW EXECUTE FUNCTION public.notify_interview_change();
CREATE OR REPLACE FUNCTION public.interview_due_reminders() RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 INSERT INTO public.interview_notifications(interview_id,recipient_type,recipient_id,kind,message,dedupe_key)
 SELECT i.id,p.kind,p.recipient,'reminder','Your accepted interview starts soon — '||to_char(i.starts_at AT TIME ZONE 'Africa/Harare','DD Mon YYYY HH24:MI')||' (Zimbabwe)',i.id::text||':'||p.kind||':reminder:'||i.starts_at::text
 FROM public.interview_requests i CROSS JOIN LATERAL (VALUES ('worker',i.worker_id),('employer',i.employer_id)) p(kind,recipient)
 WHERE i.status='accepted' AND i.starts_at>now() AND i.starts_at<=now()+interval '1 hour' AND p.recipient IS NOT NULL ON CONFLICT(dedupe_key) DO NOTHING;
$$;
REVOKE ALL ON FUNCTION public.interview_due_reminders() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.interview_due_reminders() TO service_role;
REVOKE INSERT,UPDATE,DELETE ON public.interview_requests FROM anon,authenticated;
GRANT SELECT ON public.interview_requests TO authenticated;
COMMENT ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) IS 'Service-only: server authenticates employer/admin or hashes the worker capability before selecting actor; row lock prevents stale transitions.';