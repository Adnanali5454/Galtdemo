-- Form submissions: one row per form POST from the public site.
-- form_type distinguishes the source (contact, meetings_rfp, wedding_rfp,
-- newsletter, custom). data JSONB holds arbitrary fields so any form on
-- the site can post without a schema change.

CREATE TABLE IF NOT EXISTS public.form_submissions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  form_type text NOT NULL,
  status text DEFAULT 'new',
  name text,
  email text,
  phone text,
  company text,
  message text,
  data jsonb DEFAULT '{}'::jsonb,
  page_path text,
  user_agent text,
  referrer text,
  is_read boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS form_submissions_created_idx
  ON public.form_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS form_submissions_status_idx
  ON public.form_submissions (status, is_read);
