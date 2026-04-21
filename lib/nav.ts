import "server-only"
import { createClient } from "@/lib/supabase/server"

export type NavItem = {
  label: string
  href: string
  open_in_new_tab: boolean
}

export type SiteNav = {
  header: NavItem[]
  footer_stay: NavItem[]
  footer_dine: NavItem[]
  footer_events: NavItem[]
  footer_about: NavItem[]
}

const EMPTY: SiteNav = {
  header: [],
  footer_stay: [],
  footer_dine: [],
  footer_events: [],
  footer_about: [],
}

// Fetches every visible nav item once and buckets by menu.
// Used by the public layout so the header + footer menus can be
// edited from /admin/navigation without code changes.
export async function getSiteNav(): Promise<SiteNav> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("nav_items")
    .select("menu, label, href, open_in_new_tab")
    .eq("is_visible", true)
    .order("display_order", { ascending: true })

  if (error || !data) return EMPTY

  const out: SiteNav = {
    header: [],
    footer_stay: [],
    footer_dine: [],
    footer_events: [],
    footer_about: [],
  }
  for (const row of data) {
    const menu = row.menu as keyof SiteNav
    if (menu in out) {
      out[menu].push({
        label: row.label,
        href: row.href,
        open_in_new_tab: Boolean(row.open_in_new_tab),
      })
    }
  }
  return out
}
