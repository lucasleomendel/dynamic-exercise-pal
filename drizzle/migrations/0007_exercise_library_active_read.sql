DROP POLICY IF EXISTS "Anyone can read exercises" ON public.exercise_library;
CREATE POLICY "Anyone can read active exercises" ON public.exercise_library FOR SELECT TO anon, authenticated USING (active IS TRUE);
CREATE POLICY "Master admin can read all exercises" ON public.exercise_library FOR SELECT TO authenticated USING (public.is_master_admin(auth.uid()));