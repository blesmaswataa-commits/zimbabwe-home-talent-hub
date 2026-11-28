REVOKE ALL ON FUNCTION public.grant_first_admin() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.has_role(uuid,public.app_role) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;
DROP POLICY "Approved photos and admin files" ON storage.objects;
CREATE POLICY "Approved worker photos" ON storage.objects FOR SELECT TO anon USING(bucket_id='worker-files' AND EXISTS(SELECT 1 FROM public.workers w WHERE w.photo_path=name AND w.status='approved'));
CREATE POLICY "Approved photos and admin documents" ON storage.objects FOR SELECT TO authenticated USING(bucket_id='worker-files' AND (EXISTS(SELECT 1 FROM public.workers w WHERE w.photo_path=name AND w.status='approved') OR public.has_role(auth.uid(),'admin')));