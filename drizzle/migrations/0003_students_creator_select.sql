CREATE POLICY "Personal trainers view students they created" ON public.students
  FOR SELECT TO authenticated
  USING (created_by = auth.uid() AND public.is_personal_trainer(auth.uid()));