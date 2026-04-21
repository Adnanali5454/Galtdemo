import { SiteHeader } from "@/components/layout/site-header"
import { SiteFooter } from "@/components/layout/site-footer"
import { AIConcierge } from "@/components/ai/ai-concierge"
import { getSiteSettings } from "@/lib/site-settings"
import { getSiteNav } from "@/lib/nav"
import { createClient } from "@/lib/supabase/server"

async function getDiningNav() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("dining_venues")
    .select("slug, name")
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("name", { ascending: true })
  return data || []
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, diningNav, siteNav] = await Promise.all([
    getSiteSettings(),
    getDiningNav(),
    getSiteNav(),
  ])

  return (
    <div className="relative min-h-screen flex flex-col">
      <SiteHeader settings={settings} diningNav={diningNav} siteNav={siteNav} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} diningNav={diningNav} siteNav={siteNav} />

      {/* AI Concierge - Global assistant */}
      <AIConcierge />
    </div>
  )
}
