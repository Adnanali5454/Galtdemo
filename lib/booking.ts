import { type SiteSettings } from "@/lib/site-settings"

/**
 * Builds a Synxis deep-link URL from current settings + user-supplied stay
 * parameters. Clicking this URL drops the user into the Synxis booking widget
 * preloaded with our hotel + their dates. This is the click-through fallback
 * used until a full Synxis API integration is wired up.
 */
export function buildSynxisBookingUrl(params: {
  settings: SiteSettings
  checkIn?: string | null
  checkOut?: string | null
  adults?: number
  children?: number
  rooms?: number
  promoCode?: string | null
  currency?: string
}): string {
  const { settings } = params
  const base = settings.booking_url?.replace(/\/$/, "") || "https://be-p2.synxis.com"
  const chain = settings.synexis_chain_id || "5136"
  const hotel = settings.synexis_hotel_id || "88509"

  const search = new URLSearchParams()
  search.set("hotel", hotel)
  search.set("chain", chain)
  search.set("level", "hotel")
  search.set("locale", "en-US")
  search.set("currency", params.currency || "USD")
  if (params.checkIn) search.set("arrive", params.checkIn)
  if (params.checkOut) search.set("depart", params.checkOut)
  if (typeof params.adults === "number") search.set("adult", String(params.adults))
  if (typeof params.children === "number") search.set("child", String(params.children))
  if (typeof params.rooms === "number") search.set("rooms", String(params.rooms))
  if (params.promoCode) search.set("promo", params.promoCode)

  return `${base}/?${search.toString()}`
}
