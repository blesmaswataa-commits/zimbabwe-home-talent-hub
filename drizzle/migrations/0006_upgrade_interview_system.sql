ALTER TABLE public.interview_requests
 ADD COLUMN employer_id uuid,
 ADD COLUMN interview_type text NOT NULL DEFAULT 'video',
 ADD COLUMN starts_at timestamptz,
 ADD COLUMN duration_minutes integer NOT NULL DEFAULT 30,
 ADD COLUMN proposed_by text,
 ADD COLUMN accepted_at timestamptz,
 ADD COLUMN cancelled_at timestamptz,
 ADD COLUMN completed_at timestamptz,
 ADD COLUMN outcome text,
 ADD COLUMN outcome_notes text NOT NULL DEFAULT '',
 ADD COLUMN room_name text,
 ADD COLUMN report_reason text NOT NULL DEFAULT '',
 ADD COLUMN reported_at timestamptz,
 ADD COLUMN reported_by text,
 ADD COLUMN report_resolved_at timestamptz,
 ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.interview_requests DROP CONSTRAINT IF EXISTS interview_requests_status_check;
ALTER TABLE public.interview_requests
 ADD CONSTRAINT interview_requests_status_check CHECK (status IN ('new','contacted','closed','pending','accepted','proposed','declined','cancelled','completed')),
 ADD CONSTRAINT interview_requests_type_check CHECK (interview_type IN ('video','audio')),
 ADD CONSTRAINT interview_requests_duration_check CHECK (duration_minutes IN (15,30,60)),
 ADD CONSTRAINT interview_requests_proposed_by_check CHECK (proposed_by IS NULL OR proposed_by IN ('employer','worker')),
 ADD CONSTRAINT interview_requests_outcome_check CHECK (outcome IS NULL OR outcome IN ('hired','not_hired','no_show')),
 ADD CONSTRAINT interview_requests_reported_by_check CHECK (reported_by IS NULL OR reported_by IN ('employer','worker'));
CREATE UNIQUE INDEX interview_requests_room_unique ON public.interview_requests(room_name) WHERE room_name IS NOT NULL;
CREATE INDEX interview_requests_employer ON public.interview_requests(employer_id,created_at DESC);
CREATE INDEX interview_requests_upcoming ON public.interview_requests(status,starts_at);
CREATE POLICY "Employers read own interviews" ON public.interview_requests FOR SELECT TO authenticated USING (employer_id = auth.uid());

CREATE TABLE public.interview_notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 interview_id uuid NOT NULL REFERENCES public.interview_requests(id) ON DELETE CASCADE,
 recipient_type text NOT NULL CHECK (recipient_type IN ('employer','worker')),
 recipient_id uuid NOT NULL,
 kind text NOT NULL CHECK (kind IN ('requested','accepted','declined','proposed','cancelled','reminder')),
 message text NOT NULL,
 dedupe_key text NOT NULL UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.interview_notifications TO authenticated;
GRANT ALL ON public.interview_notifications TO service_role;
ALTER TABLE public.interview_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Employers read own interview notifications" ON public.interview_notifications FOR SELECT TO authenticated USING (recipient_type = 'employer' AND recipient_id = auth.uid());
CREATE POLICY "Admins read interview notifications" ON public.interview_notifications FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX interview_notifications_recipient ON public.interview_notifications(recipient_type,recipient_id,created_at DESC);
CREATE INDEX interview_notifications_interview ON public.interview_notifications(interview_id,created_at DESC);