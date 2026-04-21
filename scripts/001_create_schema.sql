-- Galt House Hotel - Complete Database Schema
-- This script creates all tables needed for the hotel website and admin CMS

-- =============================================
-- SITE SETTINGS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  type TEXT NOT NULL DEFAULT 'string',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert default site settings
INSERT INTO site_settings (key, value, type, description) VALUES
  ('site_name', '"The Galt House Hotel"', 'string', 'Main site name'),
  ('tagline', '"Where Louisville Comes Together"', 'string', 'Site tagline'),
  ('phone', '"+1 (502) 589-5200"', 'string', 'Main contact phone'),
  ('email', '"info@galthouse.com"', 'string', 'Main contact email'),
  ('address', '{"street": "140 N Fourth Street", "city": "Louisville", "state": "KY", "zip": "40202", "country": "USA"}', 'object', 'Hotel address'),
  ('social_links', '{"facebook": "https://facebook.com/galthouse", "instagram": "https://instagram.com/galthouse", "twitter": "https://twitter.com/galthouse"}', 'object', 'Social media links'),
  ('booking_url', '"https://reservations.galthouse.com"', 'string', 'Default booking URL'),
  ('synexis_enabled', 'false', 'boolean', 'Enable Synexis booking integration'),
  ('synexis_property_id', '""', 'string', 'Synexis property ID'),
  ('ai_concierge_enabled', 'true', 'boolean', 'Enable AI concierge feature')
ON CONFLICT (key) DO NOTHING;

-- =============================================
-- PAGES TABLE (for CMS content)
-- =============================================
CREATE TABLE IF NOT EXISTS pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  meta_description TEXT,
  hero_image TEXT,
  hero_title TEXT,
  hero_subtitle TEXT,
  content_blocks JSONB DEFAULT '[]'::jsonb,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- ROOMS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'standard',
  description TEXT,
  short_description TEXT,
  price_from DECIMAL(10,2),
  size_sqft INTEGER,
  max_guests INTEGER DEFAULT 2,
  bed_type TEXT,
  view_type TEXT,
  amenities JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- DINING VENUES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS dining_venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'restaurant',
  tagline TEXT,
  description TEXT,
  cuisine TEXT,
  hours JSONB DEFAULT '[]'::jsonb,
  menu_url TEXT,
  reservation_url TEXT,
  phone TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- MEETING SPACES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS meeting_spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'meeting',
  capacity_min INTEGER,
  capacity_max INTEGER,
  size_sqft INTEGER,
  description TEXT,
  features JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  floor_plan_url TEXT,
  is_published BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- WEDDING PACKAGES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS wedding_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  capacity_min INTEGER,
  capacity_max INTEGER,
  price_from DECIMAL(10,2),
  includes JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- SPECIAL OFFERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS special_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  discount_text TEXT,
  terms TEXT,
  valid_from DATE,
  valid_until DATE,
  promo_code TEXT,
  image TEXT,
  booking_url TEXT,
  is_active BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- AMENITIES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT,
  description TEXT,
  short_description TEXT,
  category TEXT DEFAULT 'general',
  images JSONB DEFAULT '[]'::jsonb,
  hours TEXT,
  location TEXT,
  is_published BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- GALLERY IMAGES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  alt_text TEXT,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT DEFAULT 'general',
  tags JSONB DEFAULT '[]'::jsonb,
  width INTEGER,
  height INTEGER,
  sort_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- EXPERIENCES/ATTRACTIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  category TEXT DEFAULT 'attraction',
  distance TEXT,
  duration TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  external_url TEXT,
  is_published BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- ADMIN PROFILES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  role TEXT DEFAULT 'admin',
  avatar_url TEXT,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- =============================================
-- AI CONVERSATIONS TABLE (for analytics)
-- =============================================
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  messages JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- TESTIMONIALS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  author_title TEXT,
  author_image TEXT,
  content TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  source TEXT,
  is_published BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================
-- ENABLE ROW LEVEL SECURITY
-- =============================================
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE dining_venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE meeting_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE wedding_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE special_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- =============================================
-- PUBLIC READ POLICIES (for public website)
-- =============================================
CREATE POLICY "Allow public read on site_settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Allow public read on pages" ON pages FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on rooms" ON rooms FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on dining_venues" ON dining_venues FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on meeting_spaces" ON meeting_spaces FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on wedding_packages" ON wedding_packages FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on special_offers" ON special_offers FOR SELECT USING (is_active = true);
CREATE POLICY "Allow public read on amenities" ON amenities FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on gallery_images" ON gallery_images FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on experiences" ON experiences FOR SELECT USING (is_published = true);
CREATE POLICY "Allow public read on testimonials" ON testimonials FOR SELECT USING (is_published = true);

-- =============================================
-- ADMIN WRITE POLICIES (using service role or checking admin_profiles)
-- =============================================
-- Admin can do everything if they have an admin_profile
CREATE POLICY "Admin full access on site_settings" ON site_settings FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on pages" ON pages FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on rooms" ON rooms FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on dining_venues" ON dining_venues FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on meeting_spaces" ON meeting_spaces FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on wedding_packages" ON wedding_packages FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on special_offers" ON special_offers FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on amenities" ON amenities FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on gallery_images" ON gallery_images FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on experiences" ON experiences FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Admin full access on testimonials" ON testimonials FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

-- Admin profiles: users can read their own, admins can manage all
CREATE POLICY "Users can read own admin_profile" ON admin_profiles FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage admin_profiles" ON admin_profiles FOR ALL 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid() AND role = 'super_admin'));

-- AI conversations: public insert, admin read
CREATE POLICY "Public can insert ai_conversations" ON ai_conversations FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Admin can read ai_conversations" ON ai_conversations FOR SELECT 
  USING (EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = auth.uid()));

-- =============================================
-- UPDATE TIMESTAMP TRIGGER
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pages_updated_at BEFORE UPDATE ON pages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dining_venues_updated_at BEFORE UPDATE ON dining_venues FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_meeting_spaces_updated_at BEFORE UPDATE ON meeting_spaces FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_wedding_packages_updated_at BEFORE UPDATE ON wedding_packages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_special_offers_updated_at BEFORE UPDATE ON special_offers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_amenities_updated_at BEFORE UPDATE ON amenities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_gallery_images_updated_at BEFORE UPDATE ON gallery_images FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_experiences_updated_at BEFORE UPDATE ON experiences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_admin_profiles_updated_at BEFORE UPDATE ON admin_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_conversations_updated_at BEFORE UPDATE ON ai_conversations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_testimonials_updated_at BEFORE UPDATE ON testimonials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- CREATE INDEXES FOR PERFORMANCE
-- =============================================
CREATE INDEX IF NOT EXISTS idx_rooms_category ON rooms(category);
CREATE INDEX IF NOT EXISTS idx_rooms_featured ON rooms(featured);
CREATE INDEX IF NOT EXISTS idx_dining_venues_type ON dining_venues(type);
CREATE INDEX IF NOT EXISTS idx_gallery_images_category ON gallery_images(category);
CREATE INDEX IF NOT EXISTS idx_experiences_category ON experiences(category);
CREATE INDEX IF NOT EXISTS idx_special_offers_active ON special_offers(is_active);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_user_id ON admin_profiles(user_id);
