CREATE OR REPLACE FUNCTION public.audit_log_set_actor()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.actor_id := auth.uid();
    SELECT u.email,
      CASE WHEN u.raw_app_meta_data->>'role' = 'master_admin' THEN 'master_admin'
           WHEN u.raw_app_meta_data->>'role' = 'personal' THEN 'personal'
           ELSE 'user' END
      INTO NEW.actor_email, NEW.actor_role
    FROM auth.users u WHERE u.id = auth.uid();
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.audit_log_set_actor() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS trg_audit_log_set_actor ON public.audit_log;
CREATE TRIGGER trg_audit_log_set_actor BEFORE INSERT ON public.audit_log
  FOR EACH ROW EXECUTE FUNCTION public.audit_log_set_actor();

CREATE OR REPLACE FUNCTION public.is_personal_trainer(uid uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT (uid = auth.uid() OR auth.uid() IS NULL OR public.is_master_admin(auth.uid()))
    AND EXISTS (SELECT 1 FROM auth.users WHERE id = uid
      AND raw_app_meta_data->>'role' IN ('personal','master_admin'))
$$;

ALTER TABLE public.students ADD COLUMN IF NOT EXISTS created_by uuid DEFAULT auth.uid();
UPDATE public.students s SET created_by = l.personal_id
FROM (SELECT DISTINCT ON (student_id) student_id, personal_id FROM public.personal_student_links ORDER BY student_id, created_at) l
WHERE l.student_id = s.id AND s.created_by IS NULL;

DROP POLICY IF EXISTS "Personal trainers can create links" ON public.personal_student_links;
CREATE POLICY "Personal trainers can create links" ON public.personal_student_links
  FOR INSERT TO authenticated
  WITH CHECK (personal_id = auth.uid() AND public.is_personal_trainer(auth.uid())
    AND EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.created_by = auth.uid()));

DROP POLICY IF EXISTS "Anyone can read training methods" ON public.training_methods;
REVOKE SELECT ON public.training_methods FROM anon;
GRANT SELECT ON public.training_methods TO authenticated;
GRANT ALL ON public.training_methods TO service_role;
CREATE POLICY "Signed-in users read training methods" ON public.training_methods
  FOR SELECT TO authenticated USING (true);