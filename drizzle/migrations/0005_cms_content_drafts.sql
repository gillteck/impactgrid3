CREATE TABLE public.cms_content_drafts (key text PRIMARY KEY, kind text NOT NULL, record_id uuid NOT NULL, document jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.cms_content_drafts TO service_role;
ALTER TABLE public.cms_content_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors cannot browse private CMS uploads" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id <> 'cms-media');