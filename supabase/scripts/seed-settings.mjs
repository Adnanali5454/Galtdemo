// Seeds public.site_settings with real Galt House data.
// Values from https://galthouse.com/. Safe to re-run (upserts by key).
// Usage: node supabase/scripts/seed-settings.mjs
import postgres from "postgres";

const url = process.env.POSTGRES_URL_NON_POOLING;
if (!url) {
  console.error("Missing POSTGRES_URL_NON_POOLING");
  process.exit(1);
}

const settings = {
  hotel_name: "The Galt House Hotel",
  tagline: "Louisville's Only Waterfront Hotel",
  hero_title: "Welcome to The Galt House",
  hero_subtitle: "On 4th & Main, the Galt House is where guests come to experience, immerse and delight in Louisville's winning spirit.",
  property_description: "The largest hotel in Kentucky with a rich history that dates back to the 1800s. 1,310 contemporary guest rooms and suites.",
  room_count: 1310,
  address_line1: "140 N. Fourth St.",
  address_city: "Louisville",
  address_state: "KY",
  address_zip: "40202",
  phone: "502-589-5200",
  email: "info-galthotel@galthotel.com",
  map_url: "https://maps.app.goo.gl/w9UY9HiFG4esZAvu5",
  booking_url: "https://be-p2.synxis.com/",
  synexis_chain_id: "5136",
  synexis_hotel_id: "88509",
  social_facebook: "https://www.facebook.com/TheGaltHouseHotel/",
  social_twitter: "https://twitter.com/thegalthouse",
  social_instagram: "https://www.instagram.com/thegalthousehotel/",
  social_youtube: "https://www.youtube.com/c/TheGaltHouseHotel",
  social_pinterest: "https://www.pinterest.com/thegalthousehotel/_created/",
  gift_cards_url: "https://wwws-usa2.givex.com/cws4.0/ajshotels/",
  // Restaurant partner sites
  restaurant_walkers_url: "https://walkerslouisville.com/",
  restaurant_swizzle_url: "https://swizzle25.com/",
  restaurant_jockey_silks_url: "https://jockeysilksbourbonbar.com/",
  restaurant_down_one_url: "https://downonebourbonbar.com/",
  amenity_pelo_west_url: "https://www.pelowest.com/",
  // Affiliations
  partner_kentucky_derby: "Official Hotel of the Kentucky Oaks & Derby",
  partner_louisville_athletics: "Official Hotel of Louisville Athletics",
  partner_louisville_kings: "Official Hotel of Louisville Kings",
};

const sql = postgres(url, { ssl: "require", max: 1 });

let ok = 0, failed = 0;
try {
  for (const [key, value] of Object.entries(settings)) {
    try {
      await sql`
        INSERT INTO public.site_settings (key, value)
        VALUES (${key}, ${sql.json(value)})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
      `;
      ok++;
    } catch (err) {
      console.error(`  FAIL ${key}: ${err.message}`);
      failed++;
    }
  }
} finally {
  await sql.end({ timeout: 2 });
}

console.log(`Seeded settings: ok=${ok}, failed=${failed}`);
