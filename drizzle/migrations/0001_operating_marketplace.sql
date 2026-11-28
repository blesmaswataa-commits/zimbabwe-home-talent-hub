CREATE TABLE public.workers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, phone text NOT NULL,
 category text NOT NULL CHECK(category IN ('maid','nanny','cook','gardener','caregiver','assistant')),
 city text NOT NULL, suburb text NOT NULL, experience integer NOT NULL CHECK(experience BETWEEN 0 AND 70),
 salary numeric NOT NULL CHECK(salary BETWEEN 0 AND 10000), arrangement text NOT NULL CHECK(arrangement IN ('live_in','live_out','either')),
 availability text NOT NULL CHECK(availability IN ('immediate','two_weeks','one_month')), intro text NOT NULL,
 photo_path text NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','removed')),
 listing text NOT NULL DEFAULT 'free' CHECK(listing IN ('free','featured','premium')), boost_expires_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.workers TO anon, authenticated;
GRANT UPDATE(status) ON public.workers TO authenticated;
GRANT ALL ON public.workers TO service_role;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Approved profiles are public" ON public.workers FOR SELECT TO anon, authenticated USING(status='approved');
CREATE POLICY "Admins read all workers" ON public.workers FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins moderate workers" ON public.workers FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE INDEX workers_status_created ON public.workers(status,created_at DESC);
CREATE TABLE public.worker_private (
 worker_id uuid PRIMARY KEY REFERENCES public.workers(id) ON DELETE CASCADE,
 token_hash text NOT NULL, cv_path text, reference_notes text NOT NULL DEFAULT '', review_note text NOT NULL DEFAULT '', consent_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,UPDATE ON public.worker_private TO authenticated;
GRANT ALL ON public.worker_private TO service_role;
ALTER TABLE public.worker_private ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read private registrations" ON public.worker_private FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins annotate registrations" ON public.worker_private FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.business_settings (
 id integer PRIMARY KEY DEFAULT 1 CHECK(id=1), support_contact text NOT NULL DEFAULT '',
 payment_instructions text NOT NULL DEFAULT '', featured_price numeric CHECK(featured_price>0), premium_price numeric CHECK(premium_price>0)
);
GRANT SELECT ON public.business_settings TO anon,authenticated;
GRANT UPDATE ON public.business_settings TO authenticated;
GRANT ALL ON public.business_settings TO service_role;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public business settings" ON public.business_settings FOR SELECT TO anon,authenticated USING(true);
CREATE POLICY "Admins edit business settings" ON public.business_settings FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
INSERT INTO public.business_settings(id) VALUES(1);
CREATE TABLE public.interview_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), worker_id uuid NOT NULL REFERENCES public.workers(id), employer_name text NOT NULL,
 contact text NOT NULL, preferred_date date NOT NULL, message text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','contacted','closed')), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,UPDATE ON public.interview_requests TO authenticated;
GRANT ALL ON public.interview_requests TO service_role;
ALTER TABLE public.interview_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read interviews" ON public.interview_requests FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage interviews" ON public.interview_requests FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE INDEX interviews_worker ON public.interview_requests(worker_id);
CREATE TABLE public.inbox (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL CHECK(kind IN ('support','report')), worker_id uuid REFERENCES public.workers(id),
 name text NOT NULL, contact text NOT NULL, message text NOT NULL, status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','resolved')), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,UPDATE ON public.inbox TO authenticated;
GRANT ALL ON public.inbox TO service_role;
ALTER TABLE public.inbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read inbox" ON public.inbox FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins manage inbox" ON public.inbox FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE INDEX inbox_worker ON public.inbox(worker_id);
CREATE TABLE public.boost_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), worker_id uuid NOT NULL REFERENCES public.workers(id),
 plan text NOT NULL CHECK(plan IN ('featured','premium')), amount numeric NOT NULL CHECK(amount>0), reference text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','rejected')), confirmed_by uuid, confirmed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.boost_payments TO authenticated;
GRANT ALL ON public.boost_payments TO service_role;
ALTER TABLE public.boost_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read payments" ON public.boost_payments FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE INDEX payments_worker ON public.boost_payments(worker_id);
CREATE UNIQUE INDEX one_pending_payment ON public.boost_payments(worker_id) WHERE status='pending';
CREATE TABLE public.submission_limits (key text PRIMARY KEY, window_start timestamptz NOT NULL DEFAULT now(), count integer NOT NULL DEFAULT 1);
GRANT ALL ON public.submission_limits TO service_role;
ALTER TABLE public.submission_limits ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.consume_submission(_key text,_limit integer) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 DELETE FROM public.submission_limits WHERE window_start < now()-interval '2 days';
 INSERT INTO public.submission_limits(key) VALUES(_key)
 ON CONFLICT(key) DO UPDATE SET count=CASE WHEN submission_limits.window_start<now()-interval '1 hour' THEN 1 ELSE submission_limits.count+1 END,
 window_start=CASE WHEN submission_limits.window_start<now()-interval '1 hour' THEN now() ELSE submission_limits.window_start END RETURNING count INTO n;
 RETURN n<=_limit;
END; $$;
REVOKE ALL ON FUNCTION public.consume_submission(text,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.consume_submission(text,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.decide_payment(_id uuid,_confirm boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.boost_payments; w public.workers;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
 SELECT * INTO p FROM public.boost_payments WHERE id=_id FOR UPDATE;
 IF p.id IS NULL OR p.status<>'pending' THEN RAISE EXCEPTION 'Payment is no longer pending'; END IF;
 SELECT * INTO w FROM public.workers WHERE id=p.worker_id FOR UPDATE;
 IF _confirm THEN
  IF w.status<>'approved' THEN RAISE EXCEPTION 'Approve the worker before confirming payment'; END IF;
  IF w.boost_expires_at>now() THEN RAISE EXCEPTION 'Worker already has an active boost'; END IF;
  UPDATE public.boost_payments SET status='confirmed',confirmed_by=auth.uid(),confirmed_at=now() WHERE id=_id;
  UPDATE public.workers SET listing=p.plan,boost_expires_at=now()+CASE WHEN p.plan='featured' THEN interval '7 days' ELSE interval '30 days' END WHERE id=p.worker_id;
 ELSE UPDATE public.boost_payments SET status='rejected' WHERE id=_id;
 END IF;
END; $$;
REVOKE ALL ON FUNCTION public.decide_payment(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.decide_payment(uuid,boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.end_boost(_worker uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin access required'; END IF;
 UPDATE public.workers SET listing='free',boost_expires_at=NULL WHERE id=_worker;
END; $$;
REVOKE ALL ON FUNCTION public.end_boost(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.end_boost(uuid) TO authenticated;
CREATE POLICY "Approved photos and admin files" ON storage.objects FOR SELECT TO anon,authenticated USING(
 bucket_id='worker-files' AND (EXISTS(SELECT 1 FROM public.workers w WHERE w.photo_path=name AND w.status='approved') OR public.has_role(auth.uid(),'admin'))
);
