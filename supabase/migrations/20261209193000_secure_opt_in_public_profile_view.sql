-- Ensure public HomeStaff profiles are explicitly opt-in and the view obeys caller RLS.
ALTER TABLE public.homestaff_profiles
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "Public profiles are visible" ON public.homestaff_profiles;
CREATE POLICY "Public profiles are visible"
  ON public.homestaff_profiles
  FOR SELECT
  TO anon, authenticated
  USING (is_public IS TRUE);

-- Anonymous users may read only the columns exposed by the opt-in public view.
REVOKE ALL (
  user_id, display_name, account_types, business_name, business_description,
  phone, city, suburb, profile_photo_path, business_logo_path,
  created_at, updated_at, is_public
) ON public.homestaff_profiles FROM anon;

GRANT SELECT (
  user_id, display_name, account_types, business_name, business_description,
  city, suburb, profile_photo_path, business_logo_path, is_public
) ON public.homestaff_profiles TO anon;

CREATE OR REPLACE VIEW public.homestaff_public_profiles
WITH (security_barrier = true, security_invoker = true)
AS
SELECT
  user_id,
  display_name,
  account_types,
  business_name,
  business_description,
  city,
  suburb,
  profile_photo_path,
  business_logo_path
FROM public.homestaff_profiles
WHERE is_public IS TRUE;

REVOKE ALL ON TABLE public.homestaff_public_profiles FROM PUBLIC;
GRANT SELECT ON TABLE public.homestaff_public_profiles TO anon, authenticated;
