// Seeds public.pages from scraped/parsed/*.json, rewriting galthouse.com
// image URLs to the Supabase Storage URLs produced by upload-media.mjs.
// Usage: node supabase/scripts/seed-pages.mjs
import fs from "node:fs";
import path from "node:path";
import postgres from "postgres";

const url = process.env.POSTGRES_URL_NON_POOLING;
if (!url) {
  console.error("Missing POSTGRES_URL_NON_POOLING");
  process.exit(1);
}

const SCRAPED = path.join(process.cwd(), "scraped");
const PARSED_DIR = path.join(SCRAPED, "parsed");
const mediaMap = JSON.parse(fs.readFileSync(path.join(SCRAPED, "media-map.json"), "utf8"));

function rewriteUrls(obj) {
  if (typeof obj === "string") {
    let s = obj;
    for (const [oldUrl, newUrl] of Object.entries(mediaMap)) {
      if (s.includes(oldUrl)) s = s.split(oldUrl).join(newUrl);
    }
    return s;
  }
  if (Array.isArray(obj)) return obj.map(rewriteUrls);
  if (obj && typeof obj === "object") {
    const out = {};
    for (const k of Object.keys(obj)) out[k] = rewriteUrls(obj[k]);
    return out;
  }
  return obj;
}

const files = fs.readdirSync(PARSED_DIR).filter((f) => f.endsWith(".json"));
const sql = postgres(url, { ssl: "require", max: 1 });

let ok = 0, failed = 0;
try {
  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(PARSED_DIR, file), "utf8"));
    const page = rewriteUrls(raw);

    try {
      await sql`
        INSERT INTO public.pages (
          slug, title, meta_description, hero_image, hero_title, hero_subtitle,
          content, is_published
        ) VALUES (
          ${page.slug}, ${page.title}, ${page.meta_description || null},
          ${page.hero_image || null}, ${page.hero_title || page.title},
          ${page.hero_subtitle || null},
          ${sql.json(page.content || [])}, true
        )
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title,
          meta_description = EXCLUDED.meta_description,
          hero_image = EXCLUDED.hero_image,
          hero_title = EXCLUDED.hero_title,
          hero_subtitle = EXCLUDED.hero_subtitle,
          content = EXCLUDED.content,
          updated_at = now()
      `;
      ok++;
    } catch (err) {
      console.error(`  FAIL ${page.slug}: ${err.message}`);
      failed++;
    }
  }
} finally {
  await sql.end({ timeout: 2 });
}

console.log(`Seeded pages: ok=${ok}, failed=${failed}`);
