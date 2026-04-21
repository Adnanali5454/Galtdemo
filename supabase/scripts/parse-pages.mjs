// Parses scraped/pages.json (raw WP HTML) into scraped/parsed/<slug>.json
// with a simple block-based structure suitable for the `pages.content` JSONB.
//
// Output shape per page:
// {
//   wp_id, slug, title, meta_description,
//   hero_title, hero_subtitle, hero_image,
//   content: [ { type, ...props } ],
//   referenced_media: [ { src, alt, width?, height? } ]
// }
//
// Block types emitted:
//   - hero:        { heading, subheading, image }
//   - rich_text:   { html } (sanitized HTML — no elementor classes/attrs)
//   - image_grid:  { images: [{ src, alt }] }
//   - cta:         { heading, body, button_text, button_url }
//   - divider:     {}
//
// Usage: node supabase/scripts/parse-pages.mjs
import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const SCRAPED = path.join(process.cwd(), "scraped");
const OUT_DIR = path.join(SCRAPED, "parsed");
fs.mkdirSync(OUT_DIR, { recursive: true });

const pages = JSON.parse(fs.readFileSync(path.join(SCRAPED, "pages.json"), "utf8"));

function decodeHtmlEntities(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;/g, "\u2019")
    .replace(/&#8216;/g, "\u2018")
    .replace(/&#8220;/g, "\u201C")
    .replace(/&#8221;/g, "\u201D")
    .replace(/&#8211;/g, "\u2013")
    .replace(/&#8212;/g, "\u2014")
    .replace(/&#8230;/g, "\u2026")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripHtml(html) {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim();
}

// Strip all Elementor-specific attributes/classes from a DOM subtree.
// Keep only semantic markup + href/src/alt.
function cleanNode($, node) {
  $(node)
    .find("*")
    .each((_, el) => {
      const $el = $(el);
      const attrs = Object.keys(el.attribs || {});
      for (const a of attrs) {
        if (a === "href" || a === "src" || a === "alt" || a === "title") continue;
        $el.removeAttr(a);
      }
      // Drop elementor widget containers that have no meaningful content
      if (el.tagName === "div" && $el.text().trim() === "" && $el.find("img").length === 0) {
        $el.remove();
      }
    });
  // Remove script, style, elementor icons
  $(node).find("script, style, i, svg").remove();
  return $(node);
}

// Walk a cleaned subtree and extract only supported semantic elements.
function extractSemantic($, container) {
  const chunks = [];
  $(container)
    .contents()
    .each((_, el) => {
      if (el.type === "text") {
        const t = $(el).text().trim();
        if (t) chunks.push(`<p>${t}</p>`);
        return;
      }
      const tag = el.tagName?.toLowerCase();
      if (!tag) return;
      if (["h1", "h2", "h3", "h4", "h5", "h6", "p", "ul", "ol", "blockquote"].includes(tag)) {
        const inner = cleanNode($, el).html() || "";
        if (inner.trim()) chunks.push(`<${tag}>${inner}</${tag}>`);
      } else if (tag === "a") {
        const href = $(el).attr("href") || "";
        const text = $(el).text().trim();
        if (text) chunks.push(`<p><a href="${href}">${text}</a></p>`);
      } else if (tag === "img") {
        // images are handled separately
      } else if (tag === "br") {
        chunks.push("<br/>");
      } else {
        // recurse into unknown containers
        const nested = extractSemantic($, el);
        if (nested) chunks.push(nested);
      }
    });
  return chunks.join("\n").trim();
}

function parsePage(page) {
  const html = page.content?.rendered || "";
  const $ = cheerio.load(html);
  // Strip all scripts/styles (incl. JSON-LD schema blobs) up front so their
  // text content never leaks into extracted rich_text blocks.
  $("script, style, noscript, iframe").remove();
  const title = decodeHtmlEntities(page.title?.rendered || page.slug);
  const excerpt = stripHtml(page.excerpt?.rendered || "");

  // Collect all images (absolute URLs, deduped)
  const images = [];
  const seen = new Set();
  $("img").each((_, el) => {
    const src = $(el).attr("src") || $(el).attr("data-src");
    if (!src || seen.has(src)) return;
    seen.add(src);
    const alt = $(el).attr("alt") || "";
    const w = parseInt($(el).attr("width") || "0", 10) || undefined;
    const h = parseInt($(el).attr("height") || "0", 10) || undefined;
    images.push({ src, alt, width: w, height: h });
  });

  // Heuristic hero detection: first meaningful h1/h2 + first prominent image
  let heroTitle = title;
  let heroSubtitle = "";
  const firstH1 = $("h1").first().text().trim();
  const firstH2 = $("h2").first().text().trim();
  if (firstH1) {
    heroTitle = firstH1;
    if (firstH2 && firstH2 !== firstH1) heroSubtitle = firstH2;
  } else if (firstH2) {
    heroTitle = firstH2;
  }
  const heroImage = images[0]?.src || null;

  // Build block list by walking top-level sections
  const blocks = [];
  blocks.push({
    type: "hero",
    heading: heroTitle,
    subheading: heroSubtitle || excerpt.slice(0, 180),
    image: heroImage,
  });

  // Strategy: grab every section-level child's text + images and emit blocks
  // Cheerio sees the whole body; collect section/container descendants with text.
  const sectionSelectors = [
    "section.elementor-section",
    "div.elementor-widget-text-editor",
    "div.elementor-widget-heading",
    "div.elementor-widget-image",
    "div.elementor-widget-image-carousel",
    "div.elementor-widget-image-gallery",
  ];

  // Walk unique sections without duplicating nested content
  const visited = new WeakSet();
  $(sectionSelectors.join(", ")).each((_, section) => {
    if (visited.has(section)) return;
    // Mark all descendants visited
    $(section).find("*").each((_, d) => visited.add(d));
    visited.add(section);

    const sec = $(section);
    // Skip if this section is empty or only contains forms/widgets we don't handle
    const sectionText = sec.text().replace(/\s+/g, " ").trim();
    const sectionImgs = sec
      .find("img")
      .map((_, el) => ({ src: $(el).attr("src") || $(el).attr("data-src") || "", alt: $(el).attr("alt") || "" }))
      .get()
      .filter((x) => x.src);

    // Image gallery widget → image_grid block
    if (sec.hasClass("elementor-widget-image-gallery") && sectionImgs.length > 1) {
      blocks.push({ type: "image_grid", images: sectionImgs });
      return;
    }

    // Single image widget
    if (sec.hasClass("elementor-widget-image") && sectionImgs.length === 1) {
      blocks.push({ type: "image", src: sectionImgs[0].src, alt: sectionImgs[0].alt });
      return;
    }

    if (!sectionText && sectionImgs.length === 0) return;

    // Rich text block — extract semantic HTML
    const cleanedHtml = extractSemantic($, section);
    if (cleanedHtml) {
      blocks.push({ type: "rich_text", html: cleanedHtml });
    }

    // If section has additional images, emit them
    if (sectionImgs.length >= 2) {
      blocks.push({ type: "image_grid", images: sectionImgs });
    } else if (sectionImgs.length === 1 && !cleanedHtml.includes(sectionImgs[0].src)) {
      blocks.push({ type: "image", src: sectionImgs[0].src, alt: sectionImgs[0].alt });
    }
  });

  // Fallback: if no blocks extracted, emit everything as one rich_text
  if (blocks.length <= 1) {
    const all = extractSemantic($, $.root());
    if (all) blocks.push({ type: "rich_text", html: all });
  }

  return {
    wp_id: page.id,
    slug: page.slug,
    title,
    meta_description: excerpt.slice(0, 160),
    hero_title: heroTitle,
    hero_subtitle: heroSubtitle,
    hero_image: heroImage,
    content: blocks,
    referenced_media: images,
    source_url: page.link,
    source_modified: page.modified,
  };
}

console.log(`Parsing ${pages.length} pages...`);
const allMedia = new Map(); // src → { alt, pages: [] }
let totalBlocks = 0;

for (const page of pages) {
  try {
    const parsed = parsePage(page);
    const out = path.join(OUT_DIR, `${parsed.slug}.json`);
    fs.writeFileSync(out, JSON.stringify(parsed, null, 2));
    totalBlocks += parsed.content.length;

    for (const m of parsed.referenced_media) {
      if (!allMedia.has(m.src)) {
        allMedia.set(m.src, { src: m.src, alt: m.alt || "", width: m.width, height: m.height, pages: [] });
      }
      allMedia.get(m.src).pages.push(parsed.slug);
    }
  } catch (err) {
    console.error(`  FAILED ${page.slug}: ${err.message}`);
  }
}

const mediaIndex = Array.from(allMedia.values());
fs.writeFileSync(
  path.join(SCRAPED, "referenced-media.json"),
  JSON.stringify(mediaIndex, null, 2),
);

console.log(`\nParsed ${pages.length} pages → ${totalBlocks} blocks total`);
console.log(`Referenced media: ${mediaIndex.length} unique URLs`);
console.log(`Output: ${OUT_DIR}/*.json`);
console.log(`Media index: scraped/referenced-media.json`);
