// Seeds nav_items with the current hardcoded navigation structure.
// Idempotent: wipes + reinserts, so admin edits are lost if run again.
// Only intended as a first-time bootstrap.
//
// Usage: node supabase/scripts/seed-nav.mjs
import postgres from "postgres"

const url = process.env.POSTGRES_URL_NON_POOLING
if (!url) {
  console.error("Missing POSTGRES_URL_NON_POOLING")
  process.exit(1)
}

const items = [
  // Primary header nav
  { menu: "header", label: "Rooms", href: "/rooms" },
  { menu: "header", label: "Dining", href: "/dining" },
  { menu: "header", label: "Meetings", href: "/meetings" },
  { menu: "header", label: "Weddings", href: "/weddings" },
  { menu: "header", label: "Experiences", href: "/experiences" },
  { menu: "header", label: "Amenities", href: "/amenities" },
  { menu: "header", label: "Offers", href: "/offers" },
  { menu: "header", label: "Gallery", href: "/gallery" },

  // Footer: Stay
  { menu: "footer_stay", label: "Rooms & Suites", href: "/rooms" },
  { menu: "footer_stay", label: "Special Offers", href: "/offers" },
  { menu: "footer_stay", label: "Book Your Stay", href: "/booking" },
  { menu: "footer_stay", label: "Stay Packages", href: "/stay" },

  // Footer: Dine (restaurants are auto-filled from dining_venues; these are static links)
  { menu: "footer_dine", label: "All Restaurants", href: "/dining" },
  { menu: "footer_dine", label: "Walker's Exchange", href: "/dining/walkers-exchange" },
  { menu: "footer_dine", label: "Jockey Silks", href: "/dining/jockey-silks-bourbon-bar" },
  { menu: "footer_dine", label: "Swizzle", href: "/dining/swizzle" },

  // Footer: Events
  { menu: "footer_events", label: "Meetings", href: "/meetings" },
  { menu: "footer_events", label: "Weddings", href: "/weddings" },
  { menu: "footer_events", label: "Social Events", href: "/events" },
  { menu: "footer_events", label: "Request Proposal", href: "/meetings-rfp" },

  // Footer: About
  { menu: "footer_about", label: "Our Story", href: "/our-hotel" },
  { menu: "footer_about", label: "Photo Gallery", href: "/gallery" },
  { menu: "footer_about", label: "Careers", href: "/careers" },
  { menu: "footer_about", label: "Contact Us", href: "/contact" },
]

const sql = postgres(url, { ssl: "require", max: 1 })

try {
  await sql`DELETE FROM public.nav_items`
  let i = 0
  for (const it of items) {
    await sql`
      INSERT INTO public.nav_items (menu, label, href, display_order, is_visible)
      VALUES (${it.menu}, ${it.label}, ${it.href}, ${i}, true)
    `
    i++
  }
  console.log(`Seeded ${items.length} nav_items`)
} finally {
  await sql.end({ timeout: 2 })
}
