CREATE OR REPLACE FUNCTION public.is_master_admin(uid uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT (uid = auth.uid() OR auth.uid() IS NULL)
    AND EXISTS (SELECT 1 FROM auth.users WHERE id = uid AND raw_app_meta_data->>'role' = 'master_admin')
$$;

DROP POLICY IF EXISTS "Personal trainers view students they created" ON public.students;
CREATE POLICY "Personal trainers view students they just created" ON public.students
FOR SELECT TO authenticated
USING (created_by = auth.uid() AND public.is_personal_trainer(auth.uid())
  AND created_at > now() - interval '10 minutes'
  AND NOT EXISTS (SELECT 1 FROM public.personal_student_links l WHERE l.student_id = students.id));

DROP POLICY IF EXISTS "Personal trainers can create links" ON public.personal_student_links;
CREATE POLICY "Personal trainers can create links" ON public.personal_student_links
FOR INSERT TO authenticated
WITH CHECK (personal_id = auth.uid() AND public.is_personal_trainer(auth.uid())
  AND EXISTS (SELECT 1 FROM public.students s WHERE s.id = personal_student_links.student_id
    AND s.created_by = auth.uid() AND s.created_at > now() - interval '10 minutes'));