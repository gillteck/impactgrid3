CREATE TABLE public.home_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow text NOT NULL,
  title text NOT NULL,
  highlight text NOT NULL,
  description text NOT NULL,
  image_url text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.home_slides TO anon, authenticated;
GRANT ALL ON public.home_slides TO service_role;
ALTER TABLE public.home_slides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read published home slides" ON public.home_slides FOR SELECT TO anon, authenticated USING (is_published = true);

INSERT INTO public.home_slides (eyebrow, title, highlight, description, image_url, display_order, is_published) VALUES
('Strategy. Innovation. Impact.', 'Transforming Challenges Into', 'Sustainable Impact.', 'Integrated professional solutions that strengthen organisations, accelerate digital transformation and turn strategic ideas into measurable results.', '/__l5e/assets-v1/2ce557d4-cd81-4adb-962e-ffd51cf859ad/strategy-meeting.jpg', 1, true),
('Digital transformation', 'Better Systems.', 'Stronger Organisations.', 'Practical digital strategies, connected systems and improved processes that help organisations work with greater clarity and efficiency.', '/__l5e/assets-v1/cc8e8bb8-21b0-410d-85e0-bc88013d143d/digital-innovation.jpg', 2, true),
('Research and intelligence', 'Evidence That Supports', 'Confident Decisions.', 'Research, data analysis and clear insight that help leaders understand complex challenges and act with purpose.', '/__l5e/assets-v1/27b13102-ab3f-441b-a058-96e6271bd849/research-intelligence.jpg', 3, true),
('People and capability', 'Building Capacity For', 'Lasting Progress.', 'Professional training, organisational development and practical support that strengthen people, systems and institutional performance.', '/__l5e/assets-v1/49227e6a-d147-409b-a3db-b7e14ca8c1c6/professional-collaboration.jpg', 4, true);

CREATE TABLE public.professional_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 100),
  organisation text NOT NULL DEFAULT '',
  email text NOT NULL CHECK (char_length(email) <= 255),
  telephone text NOT NULL CHECK (char_length(telephone) BETWEEN 7 AND 30),
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 2 AND 200),
  service_required text NOT NULL CHECK (char_length(service_required) BETWEEN 2 AND 100),
  details text NOT NULL CHECK (char_length(details) BETWEEN 10 AND 3000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.professional_inquiries TO anon, authenticated;
GRANT ALL ON public.professional_inquiries TO service_role;
ALTER TABLE public.professional_inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Submit private professional inquiry" ON public.professional_inquiries FOR INSERT TO anon, authenticated WITH CHECK (char_length(organisation) <= 200);

COMMENT ON TABLE public.contact_inquiries IS 'DEPRECATED: retained for previous event enquiries. New professional enquiries use professional_inquiries.';