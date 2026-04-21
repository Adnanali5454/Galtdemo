import type { MetadataRoute } from "next"
import { getSiteSettings } from "@/lib/site-settings"

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings()
  const base =
    (settings.seo_site_url || "").replace(/\/$/, "") || "https://galthouse.com"
  const directive = (settings.seo_robots_directive || "all").toLowerCase()

  // Admin chooses: "all" (default), "noindex" (everything), or "dev"
  // (disallow everything). Admin and API routes are always disallowed.
  const disallow: string[] = ["/admin", "/api"]

  if (directive === "noindex" || directive === "dev") {
    return {
      rules: { userAgent: "*", disallow: "/" },
      sitemap: `${base}/sitemap.xml`,
    }
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow },
    sitemap: `${base}/sitemap.xml`,
  }
}
