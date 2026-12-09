-- Remove SECURITY DEFINER semantics from the public profile view.
-- Preserve its existing public-facing fields and visibility while making RLS explicit.
DROP POLICY IF EXISTS "Public profile fields readable" ON public.homestaff_profiles;
CREATE POLICY "Public profile fields readable"
ON public.homestaff_profiles
FOR SELECT
TO anon, authenticated
USING (true);

GRANT SELECT (
 user_id, display_name, account_types, business_name, business_description,
 city, suburb, profile_photo_path, business_logo_path
) ON public.homestaff_profiles TO anon;

CREATE OR REPLACE VIEW public.homestaff_public_profiles
WITH (security_barrier = true, security_invoker = true)
AS
SELECT user_id, display_name, account_types, business_name, business_description,
       city, suburb, profile_photo_path, business_logo_path
FROM public.homestaff_profiles;

REVOKE ALL ON TABLE public.homestaff_public_profiles FROM PUBLIC;
GRANT SELECT ON TABLE public.homestaff_public_profiles TO anon, authenticated;
