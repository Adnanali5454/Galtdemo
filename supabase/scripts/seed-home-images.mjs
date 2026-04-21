// Seeds real Galt House imagery into site_settings, rooms.featured_image,
// and dining_venues.featured_image so the home page stops falling back to
// Unsplash placeholders. Also adds partner logo URLs.
//
// All URLs reference Supabase Storage (media bucket, legacy/ prefix),
// already populated by supabase/scripts/upload-media.mjs.
//
// Usage: node supabase/scripts/seed-home-images.mjs
import postgres from "postgres"

const url = process.env.POSTGRES_URL_NON_POOLING
if (!url) {
  console.error("Missing POSTGRES_URL_NON_POOLING")
  process.exit(1)
}

const STORAGE = (s) =>
  `https://bavquzixjnjjnfbsmdnk.supabase.co/storage/v1/object/public/media/legacy/${s}`

const siteSettings = {
  // Home hero + About trio + Meetings section hero
  home_hero_image: STORAGE("f911e01c_waterfront-hotel.webp"),
  home_about_image_1: STORAGE("a103da52_Original-Galt-House-on-2nd-Main.jpg"),
  home_about_image_2: STORAGE("b9ac10a0_Conservatory-4-scaled.jpg"),
  home_about_image_3: STORAGE("981bc554_whiskey-row-day.jpeg"),
  home_meetings_image: STORAGE("66ea7ac9_Galt4.jpg"),
  // Partner logos
  partner_kentucky_derby_image: STORAGE(
    "16c67186_KyDerbyFestival-OFF-Partner-012.png",
  ),
  partner_kentucky_derby_name: "Kentucky Oaks & Derby",
  partner_louisville_athletics_image: STORAGE(
    "ffcebe4f_imageedit_0_7159654894-1024x1024-1.png",
  ),
  partner_louisville_athletics_name: "Louisville Athletics",
  partner_louisville_kings_image: STORAGE(
    "b88bee20_Louisville-Kings-Primary-300x295.png",
  ),
  partner_louisville_kings_name: "Louisville Kings",
}

// Rooms + dining featured images
const roomImages = {
  "deluxe-room": STORAGE("4b1ab561_Deluxe-Room-ADA.jpg"),
  "executive-suite": STORAGE("ab12a9b2_Wedding-3-768x512.webp"),
}

const diningImages = {
  "walkers-exchange": STORAGE("0f22056a_GaltHouse-269-HDR92.jpg"),
  "jockey-silks-bourbon-bar": STORAGE(
    "0b737d81_Galt-House-Jockey-Silks-Interior-Jan-28-202023028a-darker-qjrpqwgrshn4suyi2gsmg3sv8i8fk6vkn0b7v34nbk.jpg",
  ),
  swizzle: STORAGE("29abc0fa_Swizzle.jpg"),
  "down-one-bourbon-bar": STORAGE(
    "0aea0f5a_52579_restaurant_downone_5.jpg",
  ),
  "the-conservatory": STORAGE(
    "22c83e1c_52579_bar-lounge_the-conservatory_1-1-1024x683.jpg",
  ),
  "the-veranda": STORAGE(
    "889419e6_52579_bar-lounge_the-conservatory_4-1024x683.jpg",
  ),
}

const sql = postgres(url, { ssl: "require", max: 1 })

try {
  let n = 0
  for (const [key, value] of Object.entries(siteSettings)) {
    await sql`
      INSERT INTO public.site_settings (key, value)
      VALUES (${key}, ${sql.json(value)})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
    `
    n++
  }
  console.log(`Seeded ${n} site_settings`)

  let r = 0
  for (const [slug, img] of Object.entries(roomImages)) {
    const res = await sql`
      UPDATE public.rooms
      SET featured_image = ${img}, updated_at = now()
      WHERE slug = ${slug}
    `
    r += res.count
  }
  console.log(`Updated ${r} rooms`)

  let d = 0
  for (const [slug, img] of Object.entries(diningImages)) {
    const res = await sql`
      UPDATE public.dining_venues
      SET featured_image = ${img}, updated_at = now()
      WHERE slug = ${slug}
    `
    d += res.count
  }
  console.log(`Updated ${d} dining_venues`)
} finally {
  await sql.end({ timeout: 2 })
}
