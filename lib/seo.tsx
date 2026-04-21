import "server-only"
import type { Metadata } from "next"
import { stripHtml } from "@/lib/text"
import { type SiteSettings, formatAddress } from "@/lib/site-settings"

/**
 * Builds a Metadata object for a content row using per-row SEO fields with
 * site-wide defaults as fallback. Keeps every page's <title>, description,
 * and OG tags consistent without boilerplate per-route.
 */
export function buildEntityMetadata(params: {
  title: string
  fallbackDescription?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
  ogImage?: string | null
  featuredImage?: string | null
  noIndex?: boolean
  settings: SiteSettings
  path: string // "/rooms/deluxe-king"
}): Metadata {
  const {
    title,
    fallbackDescription,
    seoTitle,
    seoDescription,
    ogImage,
    featuredImage,
    noIndex,
    settings,
    path,
  } = params

  const finalTitle = (seoTitle?.trim() || title).trim()
  const description =
    stripHtml(seoDescription) ||
    stripHtml(fallbackDescription) ||
    stripHtml(settings.seo_default_description) ||
    stripHtml(settings.property_description) ||
    undefined
  const image =
    ogImage ||
    featuredImage ||
    settings.seo_default_og_image ||
    settings.og_image_url ||
    undefined

  const base = (settings.seo_site_url || "").replace(/\/$/, "")
  const canonical = base ? `${base}${path}` : path

  return {
    title: finalTitle,
    description,
    alternates: { canonical },
    openGraph: image
      ? {
          title: finalTitle,
          description,
          url: canonical,
          siteName: settings.hotel_name || undefined,
          images: [{ url: image }],
        }
      : undefined,
    twitter: image
      ? {
          card: "summary_large_image",
          title: finalTitle,
          description,
          site: settings.seo_twitter_handle || undefined,
          images: [image],
        }
      : undefined,
    robots: noIndex ? { index: false, follow: false } : undefined,
  }
}

// ---------------------------------------------------------------------------
// JSON-LD builders
// ---------------------------------------------------------------------------

export function hotelJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: settings.hotel_name || "The Galt House Hotel",
    description: settings.property_description || settings.tagline || undefined,
    url: settings.seo_site_url || undefined,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    image: settings.og_image_url || settings.home_hero_image || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address_line1 || undefined,
      addressLocality: settings.address_city || undefined,
      addressRegion: settings.address_state || undefined,
      postalCode: settings.address_zip || undefined,
      addressCountry: "US",
    },
    sameAs: [
      settings.social_facebook,
      settings.social_instagram,
      settings.social_twitter,
      settings.social_youtube,
      settings.social_pinterest,
    ].filter(Boolean),
  }
}

export function restaurantJsonLd(params: {
  name: string
  description?: string | null
  image?: string | null
  cuisine?: string | null
  reservationUrl?: string | null
  settings: SiteSettings
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: params.name,
    description: stripHtml(params.description) || undefined,
    image: params.image || undefined,
    servesCuisine: params.cuisine || undefined,
    acceptsReservations: params.reservationUrl ? true : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: params.settings.address_line1 || undefined,
      addressLocality: params.settings.address_city || undefined,
      addressRegion: params.settings.address_state || undefined,
      postalCode: params.settings.address_zip || undefined,
    },
    telephone: params.settings.phone || undefined,
  }
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  if (!faqs || faqs.length === 0) return null
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: stripHtml(f.answer),
      },
    })),
  }
}

export function eventVenueJsonLd(params: {
  name: string
  description?: string | null
  squareFeet?: number | null
  maxCapacity?: number | null
  settings: SiteSettings
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    name: params.name,
    description: stripHtml(params.description) || undefined,
    maximumAttendeeCapacity: params.maxCapacity || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: params.settings.address_line1 || undefined,
      addressLocality: params.settings.address_city || undefined,
      addressRegion: params.settings.address_state || undefined,
      postalCode: params.settings.address_zip || undefined,
    },
  }
}

/**
 * Inline <script type="application/ld+json"> React element for server
 * components. Strips undefined keys so we don't emit "property": null noise.
 */
export function JsonLdScript({ data }: { data: unknown }) {
  const json = JSON.stringify(data, (_k, v) => (v === undefined ? undefined : v))
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  )
}
