DROP POLICY "Visitors read published site settings" ON public.cms_public_settings;
CREATE POLICY "Visitors read published site settings"
ON public.cms_public_settings
FOR SELECT
TO anon, authenticated
USING (id = 'site');