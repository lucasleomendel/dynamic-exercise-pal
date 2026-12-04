DROP POLICY IF EXISTS "Anyone can read library updates" ON public.library_updates;
REVOKE SELECT ON public.library_updates FROM anon;
GRANT SELECT ON public.library_updates TO authenticated;
GRANT ALL ON public.library_updates TO service_role;
CREATE POLICY "Master admin reads library updates" ON public.library_updates
FOR SELECT TO authenticated
USING ((select public.is_master_admin((select auth.uid()))));