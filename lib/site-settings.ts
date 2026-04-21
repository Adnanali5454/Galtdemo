import "server-only"
import { createClient } from "@/lib/supabase/server"

// Whitelist of keys we read + expose. Extend as new settings are added.
const KEYS = [
  "hotel_name",
  "tagline",
  "hero_title",
  "hero_subtitle",
  "property_description",
  "room_count",
  "address_line1",
  "address_city",
  "address_state",
  "address_zip",
  "phone",
  "email",
  "map_url",
  "booking_url",
  "synexis_chain_id",
  "synexis_hotel_id",
  "social_facebook",
  "social_twitter",
  "social_instagram",
  "social_youtube",
  "social_pinterest",
  "gift_cards_url",
  "logo_url",
  "favicon_url",
  "og_image_url",
  "partner_kentucky_derby",
  "partner_kentucky_derby_name",
  "partner_kentucky_derby_image",
  "partner_louisville_athletics",
  "partner_louisville_athletics_name",
  "partner_louisville_athletics_image",
  "partner_louisville_kings",
  "partner_louisville_kings_name",
  "partner_louisville_kings_image",
  // Home page imagery
  "home_hero_image",
  "home_hero_video",
  "home_about_image_1",
  "home_about_image_2",
  "home_about_image_3",
  "home_meetings_image",
  // Theme
  "theme_primary",
  "theme_secondary",
  "theme_background",
  "theme_foreground",
  "theme_accent",
  "theme_gold",
  "theme_navy",
  "theme_cream",
  "theme_font_sans",
  "theme_font_serif",
  "theme_radius",
  // Documents
  "meetings_floor_plan_pdf",
  // SEO
  "seo_site_url",
  "seo_default_title",
  "seo_default_description",
  "seo_default_og_image",
  "seo_twitter_handle",
  "seo_google_analytics_id",
  "seo_google_tag_manager_id",
  "seo_google_site_verification",
  "seo_bing_site_verification",
  "seo_robots_directive",
  // AI concierge
  "ai_enabled",
  "ai_model",
  "ai_system_prompt",
  "ai_welcome_message",
  "ai_base_url",
  "ai_api_key_env",
] as const

export type SettingKey = (typeof KEYS)[number]

// Defaults used as fallbacks when a row is missing. Keeps the UI from
// flashing blank if someone deletes a setting in admin.
const DEFAULTS: Partial<Record<SettingKey, string>> = {
  hotel_name: "The Galt House Hotel",
  tagline: "Louisville's Only Waterfront Hotel",
  address_line1: "140 N. Fourth St.",
  address_city: "Louisville",
  address_state: "KY",
  address_zip: "40202",
  phone: "502-589-5200",
  email: "info-galthotel@galthotel.com",
  booking_url: "https://be-p2.synxis.com/",
}

export type SiteSettings = Record<SettingKey, string | null>

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", KEYS as unknown as string[])

  const out = {} as SiteSettings
  for (const k of KEYS) out[k] = DEFAULTS[k] ?? null

  if (!error && data) {
    for (const row of data) {
      // site_settings.value is JSONB; values we seeded are strings/numbers.
      // Normalize to string for easy template use.
      const v = row.value as unknown
      out[row.key as SettingKey] =
        v == null ? null : typeof v === "string" ? v : String(v)
    }
  }

  return out
}

// Helper: build a full address string.
export function formatAddress(s: SiteSettings): string {
  return [s.address_line1, `${s.address_city}, ${s.address_state} ${s.address_zip}`]
    .filter(Boolean)
    .join("\n")
}

// Helper: phone stripped to digits for `tel:` links.
export function telHref(phone: string | null): string {
  if (!phone) return "tel:"
  const digits = phone.replace(/\D/g, "")
  return `tel:+1${digits.startsWith("1") ? digits.slice(1) : digits}`
}
