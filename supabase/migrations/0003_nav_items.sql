-- nav_items: user-editable navigation menu rows.
-- Multiple menus (header, footer_stay, footer_dine, footer_events, footer_about)
-- are distinguished by the `menu` column. Each row has a label + href,
-- display_order for sorting, and is_visible to toggle on/off from admin.

CREATE TABLE IF NOT EXISTS public.nav_items (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  menu text NOT NULL,
  label text NOT NULL,
  href text NOT NULL,
  open_in_new_tab boolean DEFAULT false,
  is_visible boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS nav_items_menu_order_idx
  ON public.nav_items (menu, display_order);
