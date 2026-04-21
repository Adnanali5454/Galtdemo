// Downloads all images referenced in scraped/referenced-media.json from
// galthouse.com and uploads them to Supabase Storage (bucket: "media").
// Writes scraped/media-map.json: { [old_url]: new_public_url }.
//
// Usage: node supabase/scripts/upload-media.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const BUCKET = "media";
const SCRAPED = path.join(process.cwd(), "scraped");
const media = JSON.parse(fs.readFileSync(path.join(SCRAPED, "referenced-media.json"), "utf8"));

async function sb(method, url, opts = {}) {
  const headers = {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    ...(opts.headers || {}),
  };
  const res = await fetch(`${SUPABASE_URL}${url}`, { method, headers, body: opts.body });
  if (!res.ok && res.status !== 409) {
    const text = await res.text();
    throw new Error(`${method} ${url} -> ${res.status}: ${text.slice(0, 200)}`);
  }
  return res;
}

// Ensure bucket exists
console.log(`Ensuring bucket "${BUCKET}" exists...`);
try {
  const res = await sb("POST", "/storage/v1/bucket", {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
  });
  if (res.status === 409) console.log("  (already existed)");
  else console.log("  created");
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

function filenameFromUrl(url) {
  const u = new URL(url);
  const base = path.basename(u.pathname);
  // Sometimes WP returns thumbnail paths like /elementor/thumbs/foo-hash.webp
  // We keep the base filename but prefix with a short hash of the full URL to
  // avoid collisions between different sizes of the same asset.
  const h = crypto.createHash("md5").update(url).digest("hex").slice(0, 8);
  const clean = base.replace(/[^\w.-]/g, "_").slice(0, 120);
  return `legacy/${h}_${clean}`;
}

async function uploadOne({ src }) {
  const key = filenameFromUrl(src);
  // Skip if already uploaded (HEAD on public URL)
  const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeURI(key)}`;
  const head = await fetch(publicUrl, { method: "HEAD" });
  if (head.ok) return { src, publicUrl, status: "exists" };

  const r = await fetch(src);
  if (!r.ok) throw new Error(`fetch ${src} -> ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  const ct = r.headers.get("content-type") || "application/octet-stream";

  const up = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodeURI(key)}`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": ct,
      "x-upsert": "true",
    },
    body: buf,
  });
  if (!up.ok && up.status !== 409) {
    throw new Error(`upload ${src} -> ${up.status}: ${await up.text()}`);
  }
  return { src, publicUrl, status: "uploaded", size: buf.length, contentType: ct };
}

const CONCURRENCY = 8;
const map = {};
let ok = 0,
  failed = 0,
  existed = 0,
  totalBytes = 0;

console.log(`\nUploading ${media.length} images (concurrency ${CONCURRENCY})...`);
for (let i = 0; i < media.length; i += CONCURRENCY) {
  const batch = media.slice(i, i + CONCURRENCY);
  const results = await Promise.allSettled(batch.map(uploadOne));
  for (const [idx, r] of results.entries()) {
    const src = batch[idx].src;
    if (r.status === "fulfilled") {
      map[src] = r.value.publicUrl;
      if (r.value.status === "exists") existed++;
      else {
        ok++;
        totalBytes += r.value.size || 0;
      }
    } else {
      failed++;
      console.log(`  FAIL ${src}: ${r.reason.message}`);
    }
  }
  process.stdout.write(`  ${i + batch.length}/${media.length}\r`);
}

fs.writeFileSync(path.join(SCRAPED, "media-map.json"), JSON.stringify(map, null, 2));
console.log(`\nDone. uploaded=${ok}, existed=${existed}, failed=${failed}, bytes=${(totalBytes / 1024 / 1024).toFixed(1)}MB`);
console.log(`Wrote scraped/media-map.json (${Object.keys(map).length} URL rewrites)`);
