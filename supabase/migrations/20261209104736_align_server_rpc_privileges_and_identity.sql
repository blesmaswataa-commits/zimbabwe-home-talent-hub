-- Align privileged vacancy RPCs with the authenticated server-function architecture.
-- These functions are called only from server functions using the service_role key.
-- Their user identity arguments are supplied from requireSupabaseAuth context, never from browser input.

CREATE OR REPLACE FUNCTION public.homestaff_create_job_post(
 _employer_id uuid,_title text,_category text,_city text,_suburb text,
 _salary_min numeric,_salary_max numeric,_salary_currency text,_arrangement text,
 _employment_type text,_description text,_requirements text,_application_deadline date
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE new_id uuid;
BEGIN
 IF coalesce(auth.role(),'') <> 'service_role' THEN RAISE EXCEPTION 'Server-side access required'; END IF;
 IF _employer_id IS NULL OR NOT EXISTS (
   SELECT 1 FROM public.homestaff_profiles p
   WHERE p.user_id=_employer_id AND 'employer'=ANY(p.account_types)
 ) THEN RAISE EXCEPTION 'An employer account is required to post a vacancy'; END IF;
 IF _title IS NULL OR length(trim(_title)) NOT BETWEEN 5 AND 100 OR _category IS NULL
   OR _city IS NULL OR length(trim(_city)) NOT BETWEEN 2 AND 80 OR _suburb IS NULL OR length(trim(_suburb))>80
   OR _salary_currency NOT IN ('USD','ZiG') OR _arrangement NOT IN ('live_in','live_out','either')
   OR _employment_type NOT IN ('full_time','part_time','temporary')
   OR _description IS NULL OR length(trim(_description)) NOT BETWEEN 30 AND 3000
   OR length(coalesce(_requirements,''))>2000 THEN RAISE EXCEPTION 'Please check the vacancy details and try again.'; END IF;
 IF (_salary_min IS NOT NULL AND _salary_min<0) OR (_salary_max IS NOT NULL AND _salary_max<0)
   OR (_salary_min IS NOT NULL AND _salary_max IS NOT NULL AND _salary_max<_salary_min) THEN RAISE EXCEPTION 'Please check the salary range.'; END IF;
 IF _application_deadline IS NOT NULL AND _application_deadline<current_date THEN RAISE EXCEPTION 'The application deadline must be today or later.'; END IF;
 INSERT INTO public.job_posts(employer_id,title,category,city,suburb,salary_min,salary_max,salary_currency,arrangement,employment_type,description,requirements,application_deadline,status)
 VALUES(_employer_id,trim(_title),trim(_category),trim(_city),trim(_suburb),_salary_min,_salary_max,_salary_currency,_arrangement,_employment_type,trim(_description),coalesce(trim(_requirements),''),_application_deadline,'pending')
 RETURNING id INTO new_id;
 RETURN new_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_job_interaction_state(_user_id uuid,_job_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_user_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _user_id THEN RAISE EXCEPTION 'Access denied'; END IF;
   v_user_id:=auth.uid();
 END IF;
 RETURN jsonb_build_object(
  'liked',EXISTS(SELECT 1 FROM public.job_post_likes WHERE user_id=v_user_id AND job_id=_job_id),
  'saved',EXISTS(SELECT 1 FROM public.job_post_saves WHERE user_id=v_user_id AND job_id=_job_id)
 );
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_my_job_applications(_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_user_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _user_id THEN RAISE EXCEPTION 'Access denied'; END IF;
   v_user_id:=auth.uid();
 END IF;
 RETURN jsonb_build_object(
  'applicant',coalesce((SELECT jsonb_agg(jsonb_build_object(
   'id',a.id,'job_id',a.job_id,'status',a.status,'cover_message',a.cover_message,
   'employer_note',a.employer_note,'created_at',a.created_at,'updated_at',a.updated_at,
   'job_title',j.title,'city',j.city,'suburb',j.suburb,'salary_currency',j.salary_currency,
   'salary_min',j.salary_min,'salary_max',j.salary_max,'arrangement',j.arrangement)
   ORDER BY a.created_at DESC)
   FROM public.job_applications a JOIN public.job_posts j ON j.id=a.job_id
   WHERE a.applicant_id=v_user_id AND a.status<>'withdrawn'),'[]'::jsonb),
  'employer',coalesce((SELECT jsonb_agg(jsonb_build_object(
   'id',a.id,'job_id',a.job_id,'applicant_id',a.applicant_id,'worker_id',a.worker_id,
   'status',a.status,'cover_message',a.cover_message,'employer_note',a.employer_note,
   'created_at',a.created_at,'updated_at',a.updated_at,'job_title',j.title,'city',j.city,'suburb',j.suburb)
   ORDER BY a.created_at DESC)
   FROM public.job_applications a JOIN public.job_posts j ON j.id=a.job_id
   WHERE j.employer_id=v_user_id AND a.status<>'withdrawn'),'[]'::jsonb)
 );
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_my_job_posts(_employer_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_employer_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _employer_id THEN RAISE EXCEPTION 'Access denied'; END IF;
   v_user_id:=auth.uid();
 END IF;
 RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object(
  'id',j.id,'title',j.title,'category',j.category,'city',j.city,'suburb',j.suburb,
  'salary_min',j.salary_min,'salary_max',j.salary_max,'salary_currency',j.salary_currency,
  'arrangement',j.arrangement,'employment_type',j.employment_type,'description',j.description,
  'application_deadline',j.application_deadline,'status',j.status,'admin_note',j.admin_note,
  'created_at',j.created_at,'approved_at',j.approved_at
 ) ORDER BY j.created_at DESC),'[]'::jsonb) FROM public.job_posts j WHERE j.employer_id=v_user_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_my_saved_jobs(_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_user_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _user_id THEN RAISE EXCEPTION 'Access denied'; END IF;
   v_user_id:=auth.uid();
 END IF;
 RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object(
  'id',j.id,'title',j.title,'category',j.category,'city',j.city,'suburb',j.suburb,
  'salary_min',j.salary_min,'salary_max',j.salary_max,'salary_currency',j.salary_currency,
  'arrangement',j.arrangement,'employment_type',j.employment_type,'description',j.description,
  'application_deadline',j.application_deadline,'created_at',j.created_at
 ) ORDER BY j.created_at DESC),'[]'::jsonb)
 FROM public.job_post_saves s JOIN public.job_posts j ON j.id=s.job_id
 WHERE s.user_id=v_user_id AND j.status='approved'
 AND (j.application_deadline IS NULL OR j.application_deadline>=current_date));
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_submit_job_application(_applicant_id uuid,_job_id uuid,_worker_id uuid,_cover_message text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE new_id uuid; employer uuid; v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_applicant_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _applicant_id THEN RAISE EXCEPTION 'Applicant identity mismatch'; END IF;
   v_user_id:=auth.uid();
 END IF;
 SELECT employer_id INTO employer FROM public.job_posts WHERE id=_job_id AND status='approved'
 AND (application_deadline IS NULL OR application_deadline>=current_date);
 IF employer IS NULL THEN RAISE EXCEPTION 'This vacancy is no longer accepting applications.'; END IF;
 IF employer=v_user_id THEN RAISE EXCEPTION 'You cannot apply to your own vacancy.'; END IF;
 IF _worker_id IS NOT NULL AND NOT EXISTS(
   SELECT 1 FROM public.workers WHERE id=_worker_id AND auth_user_id=v_user_id AND status='approved'
 ) THEN RAISE EXCEPTION 'Choose an approved worker profile linked to your account.'; END IF;
 INSERT INTO public.job_applications(job_id,applicant_id,worker_id,cover_message,status)
 VALUES(_job_id,v_user_id,_worker_id,left(coalesce(_cover_message,''),2000),'submitted') RETURNING id INTO new_id;
 INSERT INTO public.job_notifications(recipient_id,job_id,application_id,kind,message)
 VALUES(employer,_job_id,new_id,'application_received','A job seeker has applied for your vacancy.');
 RETURN new_id;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'You have already applied for this vacancy.';
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_toggle_job_like(_user_id uuid,_job_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_user_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _user_id THEN RAISE EXCEPTION 'Access denied'; END IF;
   v_user_id:=auth.uid();
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.job_posts WHERE id=_job_id AND status='approved'
   AND (application_deadline IS NULL OR application_deadline>=current_date))
 THEN RAISE EXCEPTION 'Vacancy not available.'; END IF;
 IF EXISTS(SELECT 1 FROM public.job_post_likes WHERE job_id=_job_id AND user_id=v_user_id) THEN
   DELETE FROM public.job_post_likes WHERE job_id=_job_id AND user_id=v_user_id; RETURN false;
 END IF;
 INSERT INTO public.job_post_likes(job_id,user_id) VALUES(_job_id,v_user_id) ON CONFLICT DO NOTHING;
 RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_toggle_job_save(_user_id uuid,_job_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_user_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _user_id THEN RAISE EXCEPTION 'Access denied'; END IF;
   v_user_id:=auth.uid();
 END IF;
 IF NOT EXISTS(SELECT 1 FROM public.job_posts WHERE id=_job_id AND status='approved'
   AND (application_deadline IS NULL OR application_deadline>=current_date))
 THEN RAISE EXCEPTION 'Vacancy not available.'; END IF;
 IF EXISTS(SELECT 1 FROM public.job_post_saves WHERE job_id=_job_id AND user_id=v_user_id) THEN
   DELETE FROM public.job_post_saves WHERE job_id=_job_id AND user_id=v_user_id; RETURN false;
 END IF;
 INSERT INTO public.job_post_saves(job_id,user_id) VALUES(_job_id,v_user_id) ON CONFLICT DO NOTHING;
 RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.homestaff_update_job_application(_employer_id uuid,_application_id uuid,_status text,_employer_note text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE applicant uuid; v_user_id uuid;
BEGIN
 IF coalesce(auth.role(),'')='service_role' THEN v_user_id:=_employer_id;
 ELSE
   IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM _employer_id THEN RAISE EXCEPTION 'Employer identity mismatch'; END IF;
   v_user_id:=auth.uid();
 END IF;
 IF _status NOT IN ('under_review','shortlisted','interview','hired','unsuccessful') THEN RAISE EXCEPTION 'Invalid application status.'; END IF;
 SELECT a.applicant_id INTO applicant FROM public.job_applications a
 JOIN public.job_posts j ON j.id=a.job_id
 WHERE a.id=_application_id AND j.employer_id=v_user_id FOR UPDATE OF a;
 IF applicant IS NULL THEN RAISE EXCEPTION 'Application not found.'; END IF;
 UPDATE public.job_applications SET status=_status,employer_note=left(coalesce(_employer_note,''),1500),updated_at=now()
 WHERE id=_application_id;
 INSERT INTO public.job_notifications(recipient_id,application_id,kind,message)
 VALUES(applicant,_application_id,'application_status',CASE _status
 WHEN 'under_review' THEN 'Your application is now under review.'
 WHEN 'shortlisted' THEN 'You have been shortlisted for a vacancy.'
 WHEN 'interview' THEN 'The employer would like to interview you.'
 WHEN 'hired' THEN 'The employer has marked your application as hired.'
 ELSE 'The employer has marked your application as unsuccessful.' END);
 RETURN true;
END;
$function$;

-- These are server-only endpoints; authenticated users call the checked server wrappers.
REVOKE ALL ON FUNCTION public.homestaff_create_job_post(uuid,text,text,text,text,numeric,numeric,text,text,text,text,text,date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_create_job_post(uuid,text,text,text,text,numeric,numeric,text,text,text,text,text,date) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_job_interaction_state(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_job_interaction_state(uuid,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_my_job_applications(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_my_job_applications(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_my_job_posts(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_my_job_posts(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_my_saved_jobs(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_my_saved_jobs(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_submit_job_application(uuid,uuid,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_submit_job_application(uuid,uuid,uuid,text) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_toggle_job_like(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_toggle_job_like(uuid,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_toggle_job_save(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_toggle_job_save(uuid,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_update_job_application(uuid,uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_update_job_application(uuid,uuid,text,text) TO service_role;

REVOKE ALL ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_interview_action(uuid,text,uuid,text,jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.admin_legacy_interview_status(uuid,uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_legacy_interview_status(uuid,uuid,text) TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_admin_job_posts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_admin_job_posts() TO service_role;
REVOKE ALL ON FUNCTION public.homestaff_moderate_job_post(uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.homestaff_moderate_job_post(uuid,text,text) TO service_role;
