import type { MetadataRoute } from "next"
import { createClient } from "@/lib/supabase/server"
import { getSiteSettings } from "@/lib/site-settings"

// Dynamic sitemap pulled from every published row across every content table.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings()
  const base =
    (settings.seo_site_url || "").replace(/\/$/, "") || "https://galthouse.com"

  const supabase = await createClient()
  const now = new Date()

  const tables: Array<{
    table: string
    prefix: string
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
    priority: number
  }> = [
    { table: "pages", prefix: "", changeFrequency: "weekly", priority: 0.7 },
    { table: "rooms", prefix: "/rooms/", changeFrequency: "weekly", priority: 0.8 },
    { table: "dining_venues", prefix: "/dining/", changeFrequency: "monthly", priority: 0.7 },
    { table: "meeting_spaces", prefix: "/meetings/", changeFrequency: "monthly", priority: 0.6 },
    { table: "amenities", prefix: "/amenities/", changeFrequency: "monthly", priority: 0.5 },
    { table: "experiences", prefix: "/experiences/", changeFrequency: "monthly", priority: 0.6 },
    { table: "special_offers", prefix: "/offers/", changeFrequency: "weekly", priority: 0.7 },
    { table: "wedding_packages", prefix: "/weddings/", changeFrequency: "monthly", priority: 0.6 },
  ]

  const entries: MetadataRoute.Sitemap = []

  // Static top-level routes
  const staticRoutes = ["", "/rooms", "/dining", "/meetings", "/weddings", "/experiences", "/amenities", "/offers", "/gallery", "/booking"]
  for (const path of staticRoutes) {
    entries.push({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: path === "" ? "daily" : "weekly",
      priority: path === "" ? 1 : 0.8,
    })
  }

  for (const t of tables) {
    const { data, error } = await supabase
      .from(t.table)
      .select("slug, updated_at, no_index")
      .eq("is_published", true)
    if (error || !data) continue
    for (const row of data as { slug: string; updated_at?: string; no_index?: boolean }[]) {
      if (row.no_index) continue
      if (!row.slug) continue
      const url = t.table === "pages" ? `${base}/${row.slug}` : `${base}${t.prefix}${row.slug}`
      entries.push({
        url,
        lastModified: row.updated_at ? new Date(row.updated_at) : now,
        changeFrequency: t.changeFrequency,
        priority: t.priority,
      })
    }
  }

  return entries
}
