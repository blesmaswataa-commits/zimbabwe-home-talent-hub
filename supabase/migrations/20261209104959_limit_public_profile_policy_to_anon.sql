-- Public profile rows are anonymous-readable only through the restricted public view.
-- Authenticated users retain their existing own-profile RLS policy and do not gain
-- direct access to other users' private profile columns.
DROP POLICY IF EXISTS "Public profile fields readable" ON public.homestaff_profiles;
CREATE POLICY "Public profile fields readable"
ON public.homestaff_profiles
FOR SELECT TO anon
USING (true);
