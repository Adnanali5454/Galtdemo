// Seeds entity-specific tables from scraped WP data.
//  - faqs from hotel-faq page
//  - rooms from deluxe-room, executive-suite pages
//  - gallery_images from ALL uploaded media (largest gallery = most impact)
//  - amenities from amenities page (heuristic)
//  - dining_venues for the 7 known restaurants/bars
//
// Safe to re-run: upserts where a natural key exists (slug), otherwise
// clears + re-inserts for rooms/dining/amenities/faqs/gallery (see comments).
//
// Usage: node supabase/scripts/seed-entities.mjs
import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import postgres from "postgres";

const url = process.env.POSTGRES_URL_NON_POOLING;
if (!url) {
  console.error("Missing POSTGRES_URL_NON_POOLING");
  process.exit(1);
}

const SCRAPED = path.join(process.cwd(), "scraped");
const PARSED_DIR = path.join(SCRAPED, "parsed");
const mediaMap = JSON.parse(fs.readFileSync(path.join(SCRAPED, "media-map.json"), "utf8"));
const rawMedia = JSON.parse(fs.readFileSync(path.join(SCRAPED, "media.json"), "utf8"));

function rewrite(s) {
  if (!s) return s;
  let out = s;
  for (const [oldUrl, newUrl] of Object.entries(mediaMap)) {
    if (out.includes(oldUrl)) out = out.split(oldUrl).join(newUrl);
  }
  return out;
}

function loadPage(slug) {
  const fp = path.join(PARSED_DIR, `${slug}.json`);
  if (!fs.existsSync(fp)) return null;
  return JSON.parse(fs.readFileSync(fp, "utf8"));
}

const sql = postgres(url, { ssl: "require", max: 1 });

try {
  // =====================================
  // FAQs
  // =====================================
  console.log("== faqs ==");
  const faqPage = loadPage("hotel-faq");
  if (faqPage) {
    const allHtml = faqPage.content
      .filter((b) => b.type === "rich_text")
      .map((b) => b.html)
      .join("\n");
    const $ = cheerio.load(allHtml);
    const faqs = [];
    $("h3").each((_, h3) => {
      const q = $(h3)
        .text()
        .replace(/\s+/g, " ")
        .trim();
      const next = $(h3)
        .nextUntil("h3")
        .map((_, el) => $.html(el))
        .get()
        .join("")
        .trim();
      const answerText = cheerio.load(next || "").text().replace(/\s+/g, " ").trim();
      if (q && answerText) faqs.push({ question: q, answer: rewrite(next) });
    });
    // Clear + insert (natural key = question, too fuzzy; clear is fine for seed)
    await sql`DELETE FROM public.faqs WHERE category IS NULL OR category = 'general'`;
    let order = 0;
    for (const f of faqs) {
      await sql`
        INSERT INTO public.faqs (question, answer, category, display_order, is_published)
        VALUES (${f.question}, ${f.answer}, 'general', ${order++}, true)
      `;
    }
    console.log(`  inserted ${faqs.length} faqs`);
  }

  // =====================================
  // Rooms
  // =====================================
  console.log("== rooms ==");
  const roomSeeds = [
    {
      slug: "deluxe-room",
      name: "Deluxe Room",
      short_description: "Up to 4 guests • King or Double Queen Beds • River or City Views",
      max_guests: 4,
      bed_type: "King or Double Queen",
      amenities: ["Complimentary WiFi", "Work Desk", "River or City Views Available"],
    },
    {
      slug: "executive-suite",
      name: "Executive Suite",
      short_description: "Spacious suite with separate living area",
      max_guests: 4,
      bed_type: "King",
      amenities: ["Complimentary WiFi", "Work Desk", "Living Area", "River Views Available"],
    },
  ];

  for (const seed of roomSeeds) {
    const page = loadPage(seed.slug);
    const hero = page?.hero_image ? rewrite(page.hero_image) : null;
    const description = page?.content
      ?.filter((b) => b.type === "rich_text")
      .map((b) => rewrite(b.html))
      .join("\n\n") || null;
    const images = (page?.referenced_media || []).map((m) => rewrite(m.src));

    await sql`
      INSERT INTO public.rooms (
        slug, name, description, short_description, max_guests, bed_type,
        amenities, images, featured_image, is_published, is_featured
      )
      VALUES (
        ${seed.slug}, ${seed.name}, ${description}, ${seed.short_description},
        ${seed.max_guests}, ${seed.bed_type},
        ${sql.json(seed.amenities)}, ${sql.json(images)}, ${hero}, true, true
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = COALESCE(EXCLUDED.description, rooms.description),
        short_description = EXCLUDED.short_description,
        max_guests = EXCLUDED.max_guests,
        bed_type = EXCLUDED.bed_type,
        amenities = EXCLUDED.amenities,
        images = EXCLUDED.images,
        featured_image = COALESCE(EXCLUDED.featured_image, rooms.featured_image),
        updated_at = now()
    `;
  }
  console.log(`  upserted ${roomSeeds.length} rooms`);

  // =====================================
  // Gallery: use all uploaded media as the base gallery
  // =====================================
  console.log("== gallery_images ==");
  // Match WP media.json entries to uploaded URLs to get alt + caption
  const altBySrc = new Map();
  for (const m of rawMedia) {
    if (m.source_url && mediaMap[m.source_url]) {
      altBySrc.set(mediaMap[m.source_url], {
        alt: m.alt_text || "",
        title: m.title?.rendered || "",
        caption: m.caption?.rendered?.replace(/<[^>]+>/g, "").trim() || "",
        width: m.media_details?.width || null,
        height: m.media_details?.height || null,
      });
    }
  }

  await sql`DELETE FROM public.gallery_images WHERE category IS NULL OR category = 'legacy'`;
  const uploaded = Object.values(mediaMap);
  let order = 0;
  for (const url of uploaded) {
    const meta = altBySrc.get(url) || {};
    await sql`
      INSERT INTO public.gallery_images (
        url, alt_text, title, category, width, height,
        is_published, display_order
      )
      VALUES (
        ${url}, ${meta.alt || null}, ${meta.title || null}, 'legacy',
        ${meta.width ?? null}, ${meta.height ?? null}, true, ${order++}
      )
    `;
  }
  console.log(`  inserted ${uploaded.length} gallery_images`);

  // =====================================
  // Dining venues — 7 partner restaurants known from settings
  // =====================================
  console.log("== dining_venues ==");
  const diningSeeds = [
    {
      slug: "walkers-exchange",
      name: "Walker's Exchange",
      short_description: "Classic American dining with a Louisville soul.",
      cuisine_type: "American",
      reservation_url: "https://walkerslouisville.com/",
    },
    {
      slug: "swizzle",
      name: "Swizzle",
      short_description: "Rooftop restaurant with panoramic Louisville views.",
      cuisine_type: "Contemporary American",
      reservation_url: "https://swizzle25.com/",
    },
    {
      slug: "jockey-silks-bourbon-bar",
      name: "Jockey Silks Bourbon Bar",
      short_description: "An iconic bourbon bar with over 150 selections.",
      cuisine_type: "Bourbon Bar",
      reservation_url: "https://jockeysilksbourbonbar.com/",
    },
    {
      slug: "down-one-bourbon-bar",
      name: "Down One Bourbon Bar",
      short_description: "Speakeasy-style bourbon lounge in the heart of the hotel.",
      cuisine_type: "Bourbon Bar",
      reservation_url: "https://downonebourbonbar.com/",
    },
    {
      slug: "the-conservatory",
      name: "The Conservatory",
      short_description: "Elegant cafe-bar inside the hotel's signature atrium.",
      cuisine_type: "Cafe",
      reservation_url: null,
    },
    {
      slug: "the-veranda",
      name: "The Veranda",
      short_description: "Riverview terrace with casual dining.",
      cuisine_type: "Casual American",
      reservation_url: null,
    },
    {
      slug: "thelma-keats-coffee",
      name: "Thelma & Keats Coffee",
      short_description: "Grab-and-go coffee, pastries, and light bites.",
      cuisine_type: "Coffee & Pastries",
      reservation_url: null,
    },
  ];

  for (const seed of diningSeeds) {
    await sql`
      INSERT INTO public.dining_venues (
        slug, name, short_description, cuisine_type, reservation_url,
        is_published, is_featured
      )
      VALUES (
        ${seed.slug}, ${seed.name}, ${seed.short_description},
        ${seed.cuisine_type}, ${seed.reservation_url}, true, true
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        short_description = EXCLUDED.short_description,
        cuisine_type = EXCLUDED.cuisine_type,
        reservation_url = EXCLUDED.reservation_url,
        updated_at = now()
    `;
  }
  console.log(`  upserted ${diningSeeds.length} dining_venues`);

  // =====================================
  // Amenities
  // =====================================
  console.log("== amenities ==");
  const amenitySeeds = [
    {
      slug: "waterfront-pool",
      name: "Waterfront Pool",
      short_description: "Indoor pool with views of the Ohio River.",
      category: "Recreation",
      icon: "waves",
    },
    {
      slug: "fitness-center",
      name: "Fitness Center",
      short_description: "24/7 fitness center with cardio and strength equipment.",
      category: "Recreation",
      icon: "dumbbell",
    },
    {
      slug: "pelo-west-salon-spa",
      name: "Pelo West Salon & Spa",
      short_description: "Full-service salon and spa inside the hotel.",
      category: "Wellness",
      icon: "sparkles",
      location: "Pelo West (onsite)",
    },
    {
      slug: "valet-parking",
      name: "Valet & Self Parking",
      short_description: "Two-to-one parking ratio per guest room.",
      category: "Services",
      icon: "car",
    },
    {
      slug: "complimentary-wifi",
      name: "Complimentary Wi-Fi",
      short_description: "Free high-speed Wi-Fi throughout the hotel.",
      category: "Services",
      icon: "wifi",
    },
    {
      slug: "ups-store",
      name: "The UPS Store",
      short_description: "Onsite business services and shipping.",
      category: "Services",
      icon: "package",
    },
    {
      slug: "connector-suspension",
      name: "The Connector Suspension Bridge",
      short_description: "Enclosed skywalk connecting the East and West towers over 4th Street.",
      category: "Hotel Features",
      icon: "bridge",
    },
    {
      slug: "kentucky-grand-entrance",
      name: "The Grand Entrance & Conservatory",
      short_description: "Signature atrium lobby with horseshoe chandelier.",
      category: "Hotel Features",
      icon: "crown",
    },
  ];

  for (const seed of amenitySeeds) {
    await sql`
      INSERT INTO public.amenities (
        slug, name, short_description, category, icon, location,
        is_published, is_featured
      )
      VALUES (
        ${seed.slug}, ${seed.name}, ${seed.short_description},
        ${seed.category}, ${seed.icon}, ${seed.location || null}, true, true
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        short_description = EXCLUDED.short_description,
        category = EXCLUDED.category,
        icon = EXCLUDED.icon,
        location = COALESCE(EXCLUDED.location, amenities.location),
        updated_at = now()
    `;
  }
  console.log(`  upserted ${amenitySeeds.length} amenities`);

  console.log("\nDone.");
} finally {
  await sql.end({ timeout: 2 });
}
