import { createClient } from "@/lib/supabase/server"
import {
  BedDouble,
  UtensilsCrossed,
  Calendar,
  Heart,
  Tag,
  Image as ImageIcon,
  Star,
  Sparkles,
  MapPin,
  FileText,
  HelpCircle,
  Plus,
  ExternalLink,
  Edit,
} from "lucide-react"
import Link from "next/link"

type Counts = {
  pages: number
  rooms: number
  dining: number
  meetings: number
  weddings: number
  offers: number
  gallery: number
  testimonials: number
  experiences: number
  amenities: number
  faqs: number
}

async function getCounts(): Promise<Counts> {
  const supabase = await createClient()
  const tables = [
    "pages",
    "rooms",
    "dining_venues",
    "meeting_spaces",
    "wedding_packages",
    "special_offers",
    "gallery_images",
    "testimonials",
    "experiences",
    "amenities",
    "faqs",
  ] as const
  const results = await Promise.all(
    tables.map((t) =>
      supabase.from(t).select("id", { count: "exact", head: true }),
    ),
  )
  const [
    pages,
    rooms,
    dining,
    meetings,
    weddings,
    offers,
    gallery,
    testimonials,
    experiences,
    amenities,
    faqs,
  ] = results.map((r) => r.count || 0)
  return {
    pages,
    rooms,
    dining,
    meetings,
    weddings,
    offers,
    gallery,
    testimonials,
    experiences,
    amenities,
    faqs,
  }
}

async function getRecentlyEdited() {
  const supabase = await createClient()
  const jobs = [
    { label: "Page", href: (id: string) => `/admin/pages/${id}`, table: "pages", nameField: "title" },
    { label: "Room", href: (id: string) => `/admin/rooms/${id}`, table: "rooms", nameField: "name" },
    { label: "Dining venue", href: (id: string) => `/admin/dining/${id}`, table: "dining_venues", nameField: "name" },
    { label: "Meeting space", href: (id: string) => `/admin/meetings/${id}`, table: "meeting_spaces", nameField: "name" },
    { label: "Offer", href: (id: string) => `/admin/offers/${id}`, table: "special_offers", nameField: "name" },
  ]
  const results = await Promise.all(
    jobs.map(async (j) => {
      const { data } = await supabase
        .from(j.table)
        .select(`id, ${j.nameField}, updated_at`)
        .order("updated_at", { ascending: false })
        .limit(3)
      return (data || []).map((row) => ({
        id: row.id as string,
        name: (row as Record<string, unknown>)[j.nameField] as string,
        updated_at: (row as Record<string, unknown>).updated_at as string,
        label: j.label,
        href: j.href(row.id as string),
      }))
    }),
  )
  return results
    .flat()
    .sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""))
    .slice(0, 8)
}

const statCards = [
  { name: "Pages", key: "pages" as const, icon: FileText, href: "/admin/pages", color: "bg-blue-500/10 text-blue-500" },
  { name: "Rooms", key: "rooms" as const, icon: BedDouble, href: "/admin/rooms", color: "bg-sky-500/10 text-sky-500" },
  { name: "Dining", key: "dining" as const, icon: UtensilsCrossed, href: "/admin/dining", color: "bg-orange-500/10 text-orange-500" },
  { name: "Meeting spaces", key: "meetings" as const, icon: Calendar, href: "/admin/meetings", color: "bg-purple-500/10 text-purple-500" },
  { name: "Weddings", key: "weddings" as const, icon: Heart, href: "/admin/weddings", color: "bg-pink-500/10 text-pink-500" },
  { name: "Experiences", key: "experiences" as const, icon: Sparkles, href: "/admin/experiences", color: "bg-emerald-500/10 text-emerald-500" },
  { name: "Amenities", key: "amenities" as const, icon: MapPin, href: "/admin/amenities", color: "bg-cyan-500/10 text-cyan-500" },
  { name: "Offers", key: "offers" as const, icon: Tag, href: "/admin/offers", color: "bg-yellow-500/10 text-yellow-600" },
  { name: "Gallery", key: "gallery" as const, icon: ImageIcon, href: "/admin/gallery", color: "bg-indigo-500/10 text-indigo-500" },
  { name: "Testimonials", key: "testimonials" as const, icon: Star, href: "/admin/testimonials", color: "bg-amber-500/10 text-amber-500" },
  { name: "FAQs", key: "faqs" as const, icon: HelpCircle, href: "/admin/faqs", color: "bg-rose-500/10 text-rose-500" },
]

const quickActions = [
  { name: "New page", href: "/admin/pages", icon: FileText },
  { name: "New room", href: "/admin/rooms/new", icon: BedDouble },
  { name: "New dining venue", href: "/admin/dining/new", icon: UtensilsCrossed },
  { name: "New offer", href: "/admin/offers/new", icon: Tag },
  { name: "New FAQ", href: "/admin/faqs/new", icon: HelpCircle },
  { name: "Site settings", href: "/admin/settings", icon: Edit },
]

function relativeTime(iso?: string) {
  if (!iso) return "—"
  const now = Date.now()
  const t = new Date(iso).getTime()
  const s = Math.round((now - t) / 1000)
  if (s < 60) return "just now"
  if (s < 3600) return `${Math.round(s / 60)}m ago`
  if (s < 86400) return `${Math.round(s / 3600)}h ago`
  if (s < 604800) return `${Math.round(s / 86400)}d ago`
  return new Date(iso).toLocaleDateString()
}

export default async function AdminDashboardPage() {
  const [counts, recent] = await Promise.all([getCounts(), getRecentlyEdited()])

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Everything you can edit on the site lives here. Use the sidebar to jump in, or
            pick a quick action below.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
        >
          Open public site
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Stat cards — clickable */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {statCards.map((stat) => (
          <Link
            key={stat.key}
            href={stat.href}
            className="group bg-card border border-border rounded-xl p-4 hover:border-primary/50 hover:shadow-sm transition-all"
          >
            <div className="flex items-center gap-3">
              <div className={`${stat.color} p-2 rounded-lg`}>
                <stat.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-semibold text-foreground leading-none">
                  {counts[stat.key]}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate">{stat.name}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent edits */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-foreground">Recently edited</h2>
            <p className="text-xs text-muted-foreground">Top 8 across content types</p>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No edits yet.</p>
          ) : (
            <ul className="divide-y divide-border -mx-2">
              {recent.map((r, i) => (
                <li key={`${r.label}-${r.id}-${i}`}>
                  <Link
                    href={r.href}
                    className="flex items-center justify-between gap-4 px-2 py-2.5 rounded hover:bg-muted/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {r.name || "(untitled)"}
                      </p>
                      <p className="text-xs text-muted-foreground">{r.label}</p>
                    </div>
                    <p className="text-xs text-muted-foreground flex-shrink-0">
                      {relativeTime(r.updated_at)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="text-base font-semibold text-foreground mb-4">Quick actions</h2>
          <div className="space-y-1">
            {quickActions.map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted text-sm transition-colors"
              >
                <div className="w-7 h-7 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                  {a.name.startsWith("Site") ? (
                    <Edit className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                </div>
                <span className="flex-1">{a.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
