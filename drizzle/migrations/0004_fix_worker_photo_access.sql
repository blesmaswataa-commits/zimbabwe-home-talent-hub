DROP POLICY IF EXISTS "Approved worker photos" ON storage.objects;
DROP POLICY IF EXISTS "Approved photos and admin documents" ON storage.objects;
CREATE POLICY "Approved worker photos" ON storage.objects FOR SELECT TO anon
USING (bucket_id = 'worker-files' AND EXISTS (SELECT 1 FROM public.workers w WHERE w.photo_path = storage.objects.name AND w.status = 'approved'));
CREATE POLICY "Approved photos and admin documents" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'worker-files' AND (EXISTS (SELECT 1 FROM public.workers w WHERE w.photo_path = storage.objects.name AND w.status = 'approved') OR public.has_role(auth.uid(), 'admin')));