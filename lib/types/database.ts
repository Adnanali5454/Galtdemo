// Database types for The Galt House CMS

export interface SiteSettings {
  id: string
  key: string
  value: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface Page {
  id: string
  slug: string
  title: string
  meta_description?: string
  hero_image?: string
  hero_title?: string
  hero_subtitle?: string
  content: ContentBlock[]
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface ContentBlock {
  id: string
  type: 'text' | 'image' | 'gallery' | 'cta' | 'features' | 'testimonials' | 'rooms' | 'dining'
  data: Record<string, unknown>
}

export interface Room {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  price_from?: number
  size_sqft?: number
  max_guests: number
  bed_type?: string
  amenities: string[]
  images: string[]
  featured_image?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface DiningVenue {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  cuisine_type?: string
  hours: {
    monday?: string
    tuesday?: string
    wednesday?: string
    thursday?: string
    friday?: string
    saturday?: string
    sunday?: string
  }
  price_range?: string
  dress_code?: string
  reservation_required: boolean
  reservation_url?: string
  menu_url?: string
  images: string[]
  featured_image?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface MeetingSpace {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  capacity_min?: number
  capacity_max?: number
  square_feet?: number
  setup_options: string[]
  amenities: string[]
  images: string[]
  featured_image?: string
  floor_plan_image?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface WeddingPackage {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  price_from?: number
  guest_count_min?: number
  guest_count_max?: number
  includes: string[]
  venues: string[]
  images: string[]
  featured_image?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface SpecialOffer {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  discount_type?: 'percentage' | 'fixed' | 'package'
  discount_value?: number
  promo_code?: string
  valid_from?: string
  valid_until?: string
  terms_conditions?: string
  images: string[]
  featured_image?: string
  booking_url?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Amenity {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  category?: string
  hours: Record<string, string>
  location?: string
  images: string[]
  featured_image?: string
  icon?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface GalleryImage {
  id: string
  title?: string
  description?: string
  url: string
  thumbnail_url?: string
  category?: string
  tags: string[]
  alt_text?: string
  width?: number
  height?: number
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Experience {
  id: string
  name: string
  slug: string
  description?: string
  short_description?: string
  category?: string
  duration?: string
  price_from?: number
  location?: string
  availability?: string
  images: string[]
  featured_image?: string
  booking_url?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Testimonial {
  id: string
  guest_name: string
  guest_title?: string
  guest_location?: string
  content: string
  rating?: number
  stay_date?: string
  room_type?: string
  avatar_url?: string
  is_featured: boolean
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface AdminProfile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  role: 'super_admin' | 'admin' | 'editor'
  is_active: boolean
  last_login?: string
  created_at: string
  updated_at: string
}

// Navigation types
export interface NavItem {
  label: string
  href: string
  children?: NavItem[]
}

// Booking types for Synexis integration
export interface BookingSearchParams {
  checkIn: string
  checkOut: string
  adults: number
  children: number
  rooms: number
  promoCode?: string
}
