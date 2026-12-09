-- Vacancy creation must be limited to users with an employer account type.
CREATE OR REPLACE FUNCTION public.homestaff_create_job_post(_employer_id uuid, _title text, _category text, _city text, _suburb text, _salary_min numeric, _salary_max numeric, _salary_currency text, _arrangement text, _employment_type text, _description text, _requirements text, _application_deadline date)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE new_id uuid;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> _employer_id THEN
    RAISE EXCEPTION 'Employer identity mismatch';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.homestaff_profiles p
    WHERE p.user_id = auth.uid() AND 'employer' = ANY(p.account_types)
  ) THEN
    RAISE EXCEPTION 'An employer account is required to post a vacancy';
  END IF;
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
  VALUES(auth.uid(),trim(_title),trim(_category),trim(_city),trim(_suburb),_salary_min,_salary_max,_salary_currency,_arrangement,_employment_type,trim(_description),coalesce(trim(_requirements),''),_application_deadline,'pending')
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$function$;
