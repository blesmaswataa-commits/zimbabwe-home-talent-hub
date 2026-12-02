DROP TRIGGER IF EXISTS on_auth_user_created_grant_admin ON auth.users;
DROP FUNCTION IF EXISTS public.grant_first_admin();
DROP POLICY IF EXISTS "Public business settings" ON public.business_settings;
CREATE POLICY "Public business settings" ON public.business_settings FOR SELECT TO anon, authenticated USING (id = 1);
DROP POLICY IF EXISTS "Approved worker photos" ON storage.objects;
DROP POLICY IF EXISTS "Approved photos and admin documents" ON storage.objects;
CREATE POLICY "Admins read worker files" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'worker-files' AND public.has_role(auth.uid(), 'admin'));