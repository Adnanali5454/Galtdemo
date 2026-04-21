import { createClient } from "@/lib/supabase/server"
import { 
  BedDouble, 
  UtensilsCrossed, 
  Calendar, 
  Heart, 
  Tag, 
  Image, 
  Star,
  TrendingUp,
  Users,
  Eye,
  ArrowUpRight,
  Sparkles,
  MapPin,
} from "lucide-react"
import Link from "next/link"

async function getStats() {
  const supabase = await createClient()
  
  const [rooms, dining, meetings, weddings, offers, gallery, testimonials, experiences, amenities] = await Promise.all([
    supabase.from("rooms").select("id", { count: "exact" }),
    supabase.from("dining_venues").select("id", { count: "exact" }),
    supabase.from("meeting_spaces").select("id", { count: "exact" }),
    supabase.from("wedding_packages").select("id", { count: "exact" }),
    supabase.from("special_offers").select("id", { count: "exact" }),
    supabase.from("gallery_images").select("id", { count: "exact" }),
    supabase.from("testimonials").select("id", { count: "exact" }),
    supabase.from("experiences").select("id", { count: "exact" }),
    supabase.from("amenities").select("id", { count: "exact" }),
  ])

  return {
    rooms: rooms.count || 0,
    dining: dining.count || 0,
    meetings: meetings.count || 0,
    weddings: weddings.count || 0,
    offers: offers.count || 0,
    gallery: gallery.count || 0,
    testimonials: testimonials.count || 0,
    experiences: experiences.count || 0,
    amenities: amenities.count || 0,
  }
}

const statCards = [
  { name: "Rooms", key: "rooms", icon: BedDouble, href: "/admin/rooms", color: "text-blue-500", bg: "bg-blue-500/10" },
  { name: "Dining Venues", key: "dining", icon: UtensilsCrossed, href: "/admin/dining", color: "text-orange-500", bg: "bg-orange-500/10" },
  { name: "Meeting Spaces", key: "meetings", icon: Calendar, href: "/admin/meetings", color: "text-purple-500", bg: "bg-purple-500/10" },
  { name: "Wedding Packages", key: "weddings", icon: Heart, href: "/admin/weddings", color: "text-pink-500", bg: "bg-pink-500/10" },
  { name: "Experiences", key: "experiences", icon: Sparkles, href: "/admin/experiences", color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { name: "Amenities", key: "amenities", icon: MapPin, href: "/admin/amenities", color: "text-cyan-500", bg: "bg-cyan-500/10" },
  { name: "Special Offers", key: "offers", icon: Tag, href: "/admin/offers", color: "text-yellow-500", bg: "bg-yellow-500/10" },
  { name: "Gallery Images", key: "gallery", icon: Image, href: "/admin/gallery", color: "text-indigo-500", bg: "bg-indigo-500/10" },
  { name: "Testimonials", key: "testimonials", icon: Star, href: "/admin/testimonials", color: "text-amber-500", bg: "bg-amber-500/10" },
]

const quickActions = [
  { name: "Add New Room", href: "/admin/rooms/new", icon: BedDouble },
  { name: "Add Dining Venue", href: "/admin/dining/new", icon: UtensilsCrossed },
  { name: "Create Offer", href: "/admin/offers/new", icon: Tag },
  { name: "Upload to Gallery", href: "/admin/gallery/new", icon: Image },
]

export default async function AdminDashboardPage() {
  const stats = await getStats()

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to The Galt House Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <Link
            key={stat.key}
            href={stat.href}
            className="group relative bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition-all"
          >
            <div className="flex items-start justify-between">
              <div className={`${stat.bg} p-3 rounded-lg`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <ArrowUpRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="mt-4">
              <p className="text-3xl font-semibold text-foreground">
                {stats[stat.key as keyof typeof stats]}
              </p>
              <p className="text-sm text-muted-foreground mt-1">{stat.name}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className="flex flex-col items-center gap-3 p-4 bg-muted/50 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors text-center"
            >
              <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center">
                <action.icon className="h-6 w-6" />
              </div>
              <span className="text-sm font-medium">{action.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Getting Started */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Getting Started</h2>
          <ul className="space-y-3">
            <li className="flex items-start gap-3 text-sm">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-semibold text-primary">1</span>
              </div>
              <div>
                <p className="font-medium text-foreground">Add Your Rooms</p>
                <p className="text-muted-foreground">Start by adding your hotel rooms with images and details.</p>
              </div>
            </li>
            <li className="flex items-start gap-3 text-sm">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-semibold text-primary">2</span>
              </div>
              <div>
                <p className="font-medium text-foreground">Set Up Dining Venues</p>
                <p className="text-muted-foreground">Add restaurants, bars, and dining options.</p>
              </div>
            </li>
            <li className="flex items-start gap-3 text-sm">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-semibold text-primary">3</span>
              </div>
              <div>
                <p className="font-medium text-foreground">Configure Site Settings</p>
                <p className="text-muted-foreground">Update contact info, social links, and branding.</p>
              </div>
            </li>
          </ul>
        </div>

        {/* System Status */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">System Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-foreground">Database</span>
              </div>
              <span className="text-sm text-muted-foreground">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                <span className="text-sm text-foreground">AI Concierge</span>
              </div>
              <span className="text-sm text-muted-foreground">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <span className="text-sm text-foreground">Synexis Booking</span>
              </div>
              <span className="text-sm text-muted-foreground">Placeholder Mode</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
