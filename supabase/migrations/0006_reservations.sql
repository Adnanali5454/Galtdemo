-- Reservations: stores guest-submitted booking requests originating from the
-- site. The Synxis deep-link flow doesn't require a DB write (Synxis confirms
-- on their side), but we log the click-through so ops can see demand, and
-- the row is ready for a future real-API integration.

CREATE TABLE IF NOT EXISTS public.reservations (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  -- Source
  source text DEFAULT 'synxis_deeplink',
  status text DEFAULT 'initiated',
  -- Guest
  guest_name text,
  guest_email text,
  guest_phone text,
  -- Stay
  check_in date,
  check_out date,
  adults integer DEFAULT 1,
  children integer DEFAULT 0,
  room_slug text,
  promo_code text,
  -- Pricing (populated later if we add real API)
  estimated_total numeric,
  currency text DEFAULT 'USD',
  -- External refs
  synxis_confirmation text,
  notes text,
  user_agent text,
  referrer text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS reservations_created_at_idx
  ON public.reservations (created_at DESC);

CREATE INDEX IF NOT EXISTS reservations_status_idx
  ON public.reservations (status);
