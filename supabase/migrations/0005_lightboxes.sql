-- Lightboxes / popups. One row = one popup definition.
-- Triggers: page_load (with delay), exit_intent, scroll_percent, manual.
-- Templates: classic (centered modal), split (image left / copy right),
--            video (big video with CTA), newsletter (email capture).

CREATE TABLE IF NOT EXISTS public.lightboxes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  template text NOT NULL DEFAULT 'classic',
  trigger_type text NOT NULL DEFAULT 'page_load',
  trigger_value integer DEFAULT 5,
  pages_include text[] DEFAULT NULL,
  pages_exclude text[] DEFAULT NULL,
  show_once boolean DEFAULT true,
  heading text,
  body text,
  image_url text,
  video_url text,
  cta_text text,
  cta_url text,
  secondary_cta_text text,
  secondary_cta_url text,
  background_color text,
  text_color text,
  is_published boolean DEFAULT false,
  display_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);
