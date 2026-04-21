// Pulls all pages + media from galthouse.com's WP REST API into scraped/*.json.
// Usage (from Galtdemo/): node supabase/scripts/scrape-wp.mjs
// No auth needed; WP REST is public.
import fs from "node:fs";
import path from "node:path";

const BASE = "https://galthouse.com/wp-json/wp/v2";
const OUT_DIR = path.join(process.cwd(), "scraped");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function getAll(resource, fields) {
  const results = [];
  let page = 1;
  const perPage = 100;
  while (true) {
    const url = `${BASE}/${resource}?per_page=${perPage}&page=${page}${
      fields ? `&_fields=${fields}` : ""
    }`;
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 400 && page > 1) break; // past the end
      throw new Error(`${url} -> ${res.status}`);
    }
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    results.push(...batch);
    const totalPages = parseInt(res.headers.get("x-wp-totalpages") || "1", 10);
    console.log(
      `  ${resource} page ${page}/${totalPages} (+${batch.length}, total ${results.length})`,
    );
    if (page >= totalPages) break;
    page += 1;
  }
  return results;
}

function writeJson(name, data) {
  const out = path.join(OUT_DIR, name);
  fs.writeFileSync(out, JSON.stringify(data, null, 2));
  console.log(`  wrote ${out} (${data.length ?? "object"} items)`);
}

console.log("== pages ==");
const pages = await getAll(
  "pages",
  "id,slug,title,link,parent,status,date,modified,excerpt,content,featured_media,yoast_head_json",
);
writeJson("pages.json", pages);

console.log("== media ==");
const media = await getAll(
  "media",
  "id,slug,title,source_url,mime_type,media_details,alt_text,caption,date",
);
writeJson("media.json", media);

console.log("== posts (blog) ==");
try {
  const posts = await getAll(
    "posts",
    "id,slug,title,link,date,modified,excerpt,content,featured_media",
  );
  writeJson("posts.json", posts);
} catch (e) {
  console.log("  (skipped: " + e.message + ")");
}

console.log("== categories ==");
try {
  const cats = await getAll("categories", "id,name,slug,description,count,parent");
  writeJson("categories.json", cats);
} catch (e) {
  console.log("  (skipped: " + e.message + ")");
}

console.log("\nDone.");
console.log(`Pages: ${pages.length}, Media: ${media.length}`);
