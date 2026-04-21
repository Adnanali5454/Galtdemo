import { createClient } from "@/lib/supabase/server"
import { HeroSection } from "@/components/sections/hero-section"
import { SectionHeader } from "@/components/sections/section-header"
import { getSiteSettings } from "@/lib/site-settings"
import {
  Users,
  Maximize2,
  Monitor,
  Wifi,
  Coffee,
  ChevronRight,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  Building,
  FileDown,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { RoomPlaceholder } from "@/components/meetings/room-placeholder"
import { stripHtml } from "@/lib/text"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Meetings & Events | The Galt House Hotel",
  description: "Over 130,000 sq ft of flexible event space in Louisville. Host conferences, galas, and corporate events at Kentucky's premier waterfront venue.",
}

async function getMeetingSpaces() {
  const supabase = await createClient()
  const { data: spaces } = await supabase
    .from("meeting_spaces")
    .select("*")
    .eq("is_published", true)
    .order("display_order")

  return spaces && spaces.length > 0 ? spaces : defaultSpaces
}

function buildStats(
  spaces: Array<{ square_feet?: number | null; capacity_max?: number | null }>,
) {
  const maxCap = spaces.reduce((m, s) => Math.max(m, s.capacity_max || 0), 0)
  return [
    // Marketing number. Summing rows would double-count combinable ballrooms.
    { value: "130,000", label: "Sq Ft Total Space" },
    { value: `${spaces.length}`, label: "Meeting Rooms" },
    {
      value: maxCap > 0 ? maxCap.toLocaleString("en-US") : "3,000",
      label: "Max Capacity",
    },
    { value: "24/7", label: "Support Available" },
  ]
}

const defaultSpaces = [
  {
    id: "1",
    name: "Grand Ballroom",
    slug: "grand-ballroom",
    description: "Our largest and most elegant venue, perfect for galas, conferences, and grand celebrations.",
    short_description: "Louisville's premier ballroom for grand events",
    featured_image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    capacity_max: 3000,
    square_feet: 28000,
    amenities: ["Built-in AV", "Stage", "Dance Floor", "Catering Kitchen"],
    is_featured: true,
  },
  {
    id: "2",
    name: "Waterfront Pavilion",
    slug: "waterfront-pavilion",
    description: "Glass-enclosed space with stunning Ohio River views, ideal for receptions and corporate events.",
    short_description: "Stunning river views for memorable events",
    featured_image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80",
    capacity_max: 500,
    square_feet: 8000,
    amenities: ["Panoramic Views", "Natural Light", "Outdoor Terrace", "Built-in Bar"],
    is_featured: true,
  },
  {
    id: "3",
    name: "Executive Boardrooms",
    slug: "executive-boardrooms",
    description: "Intimate spaces equipped with the latest technology for productive meetings.",
    short_description: "State-of-the-art boardroom facilities",
    featured_image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
    capacity_max: 30,
    square_feet: 800,
    amenities: ["Video Conferencing", "Whiteboard", "Private Catering", "Natural Light"],
    is_featured: true,
  },
  {
    id: "4",
    name: "Riverview Terrace",
    slug: "riverview-terrace",
    description: "Outdoor event space with breathtaking river views, perfect for cocktail receptions.",
    short_description: "Open-air events with stunning views",
    featured_image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80",
    capacity_max: 400,
    square_feet: 5000,
    amenities: ["River Views", "Tent Options", "Outdoor Lighting", "Portable Bars"],
    is_featured: false,
  },
  {
    id: "5",
    name: "Bluegrass Room",
    slug: "bluegrass-room",
    description: "Versatile mid-sized venue suitable for breakout sessions and smaller gatherings.",
    short_description: "Flexible space for various events",
    featured_image: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80",
    capacity_max: 200,
    square_feet: 3000,
    amenities: ["Divisible Space", "AV Equipment", "Catering Service", "WiFi"],
    is_featured: false,
  },
]

const eventTypes = [
  { icon: <Building className="h-6 w-6" />, title: "Corporate Conferences", description: "Full-service meeting solutions" },
  { icon: <Users className="h-6 w-6" />, title: "Galas & Receptions", description: "Elegant celebrations" },
  { icon: <Calendar className="h-6 w-6" />, title: "Trade Shows", description: "Flexible exhibition space" },
  { icon: <Monitor className="h-6 w-6" />, title: "Hybrid Events", description: "Seamless virtual integration" },
]

export default async function MeetingsPage() {
  const [spaces, settings] = await Promise.all([getMeetingSpaces(), getSiteSettings()])
  const featuredSpaces = spaces.filter((s: typeof defaultSpaces[0]) => s.is_featured)
  const otherSpaces = spaces.filter((s: typeof defaultSpaces[0]) => !s.is_featured)
  const stats = buildStats(spaces)
  const floorPlanPdf = settings.meetings_floor_plan_pdf

  return (
    <main>
      {/* Hero */}
      <HeroSection
        title="Where Business Meets Brilliance"
        subtitle="Over 130,000 square feet of flexible event space with stunning waterfront views and world-class service."
        backgroundImage="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1920&q=80"
        showBooking={false}
        height="large"
        overlay="gradient"
      >
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="#spaces"
            className="px-8 py-4 rounded-full bg-gold text-navy hover:bg-gold-light transition-colors font-medium shadow-lg"
          >
            View Venues
          </Link>
          <Link
            href="#inquiry"
            className="px-8 py-4 rounded-full border-2 border-white/50 text-white hover:bg-white/10 transition-colors font-medium backdrop-blur-sm"
          >
            Request Proposal
          </Link>
          {floorPlanPdf ? (
            <a
              href={floorPlanPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors font-medium backdrop-blur-sm inline-flex items-center gap-2"
            >
              <FileDown className="h-4 w-4" />
              Floor Plans PDF
            </a>
          ) : null}
        </div>
      </HeroSection>

      {/* Stats Bar */}
      <section className="relative z-10 -mt-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 rounded-2xl bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-2xl md:text-3xl font-serif font-medium text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Event Types */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Our Services"
            title="Events We Excel At"
            description="From intimate board meetings to grand conventions, we have the expertise and facilities to make your event exceptional."
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {eventTypes.map((type, i) => (
              <div key={i} className="p-6 rounded-2xl bg-card/50 border border-border/50 text-center hover:border-primary/30 transition-colors">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                  {type.icon}
                </div>
                <h3 className="font-medium mb-2">{type.title}</h3>
                <p className="text-sm text-muted-foreground">{type.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Venues */}
      <section id="spaces" className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Featured Venues"
            title="Signature Event Spaces"
            description="Our most popular venues for unforgettable gatherings."
          />
          
          <div className="space-y-12">
            {featuredSpaces.map((space: typeof defaultSpaces[0], i: number) => (
              <VenueCard key={space.id} space={space} reverse={i % 2 === 1} />
            ))}
          </div>
        </div>
      </section>

      {/* Other Venues */}
      {otherSpaces.length > 0 && (
        <section className="py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <SectionHeader
              badge="More Options"
              title="Additional Venues"
              description="Explore our full range of meeting and event spaces."
            />
            
            <div className="grid md:grid-cols-2 gap-8">
              {otherSpaces.map((space: typeof defaultSpaces[0]) => (
                <SmallVenueCard key={space.id} space={space} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <SectionHeader
                badge="Full Service"
                title="Everything You Need"
                description="Our dedicated events team handles every detail so you can focus on your guests."
                align="left"
              />
              
              <div className="grid grid-cols-2 gap-4 mt-8">
                <ServiceItem icon={<Monitor className="h-5 w-5" />} title="AV Technology" />
                <ServiceItem icon={<Wifi className="h-5 w-5" />} title="High-Speed WiFi" />
                <ServiceItem icon={<Coffee className="h-5 w-5" />} title="Catering Services" />
                <ServiceItem icon={<Users className="h-5 w-5" />} title="Event Planning" />
              </div>
              
              <Link
                href="#inquiry"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                Contact Our Team
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            
            <div className="aspect-[4/3] rounded-3xl overflow-hidden relative">
              <Image
                src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80"
                alt="Event Setup"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Inquiry Form Placeholder */}
      <section id="inquiry" className="py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <SectionHeader
            badge="Get Started"
            title="Request a Proposal"
            description="Tell us about your event and our team will create a customized proposal for you."
          />
          
          <div className="p-8 rounded-2xl bg-card border border-border/50">
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Name *</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Company</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="Company name"
                  />
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <input
                    type="tel"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="(555) 000-0000"
                  />
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Event Type</label>
                  <select className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors">
                    <option>Conference</option>
                    <option>Meeting</option>
                    <option>Gala / Reception</option>
                    <option>Trade Show</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Expected Attendance</label>
                  <select className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors">
                    <option>1-50</option>
                    <option>51-100</option>
                    <option>101-250</option>
                    <option>251-500</option>
                    <option>500+</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Event Details</label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
                  placeholder="Tell us about your event..."
                />
              </div>
              
              <button
                type="submit"
                className="w-full px-6 py-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                Submit Request
              </button>
            </form>
            
            <div className="mt-8 pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground text-center mb-4">Or contact us directly:</p>
              <div className="flex flex-wrap justify-center gap-6">
                <a href="tel:+15025895200" className="flex items-center gap-2 text-primary hover:underline">
                  <Phone className="h-4 w-4" />
                  (502) 589-5200
                </a>
                <a href="mailto:events@galthouse.com" className="flex items-center gap-2 text-primary hover:underline">
                  <Mail className="h-4 w-4" />
                  events@galthouse.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function dimensionsFromAmenities(amenities: string[]): string | null {
  const d = amenities.find((a) => a.startsWith("Dimensions:"))
  return d ? d.replace("Dimensions: ", "") : null
}

function VenueCard({ space, reverse = false }: { space: typeof defaultSpaces[0]; reverse?: boolean }) {
  const amenities = Array.isArray(space.amenities) ? (space.amenities as string[]) : []
  const dims = dimensionsFromAmenities(amenities)
  const img: string | null = space.featured_image || null

  return (
    <div className="grid lg:grid-cols-2 gap-8 items-center">
      <div className={reverse ? "lg:order-2" : ""}>
        <Link
          href={`/meetings/${space.slug}`}
          className="block aspect-[4/3] rounded-3xl overflow-hidden relative group"
        >
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img}
              alt={space.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <RoomPlaceholder
              name={space.name}
              dimensionsLabel={dims}
              squareFeet={space.square_feet}
            />
          )}
        </Link>
      </div>

      <div className={reverse ? "lg:order-1" : ""}>
        <h3 className="font-serif text-2xl md:text-3xl font-medium mb-4">{space.name}</h3>

        <div className="flex flex-wrap gap-6 mb-4 text-sm">
          {space.capacity_max ? (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <span>Up to {space.capacity_max.toLocaleString("en-US")} guests</span>
            </div>
          ) : null}
          {space.square_feet ? (
            <div className="flex items-center gap-2">
              <Maximize2 className="h-4 w-4 text-primary" />
              <span>{space.square_feet.toLocaleString("en-US")} sq ft</span>
            </div>
          ) : null}
        </div>

        {space.description || space.short_description ? (
          <p className="text-muted-foreground leading-relaxed mb-6">
            {stripHtml(space.description || space.short_description)}
          </p>
        ) : null}

        {amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {amenities.map((amenity: string, i: number) => (
              <span key={i} className="px-3 py-1 rounded-full bg-muted text-sm">
                {amenity}
              </span>
            ))}
          </div>
        )}

        <Link
          href={`/meetings/${space.slug}`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
        >
          View details
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}

function SmallVenueCard({ space }: { space: typeof defaultSpaces[0] }) {
  const amenities = Array.isArray(space.amenities) ? (space.amenities as string[]) : []
  const dims = dimensionsFromAmenities(amenities)
  const img: string | null = space.featured_image || null

  return (
    <Link
      href={`/meetings/${space.slug}`}
      className="group flex gap-6 p-6 rounded-2xl bg-card/50 border border-border/50 hover:border-primary/30 transition-all"
    >
      <div className="w-32 h-32 rounded-xl overflow-hidden flex-shrink-0 relative">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={space.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <RoomPlaceholder
            name={space.name}
            dimensionsLabel={dims}
            squareFeet={space.square_feet}
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-serif text-lg font-medium mb-2">{space.name}</h3>
        {space.short_description ? (
          <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{stripHtml(space.short_description)}</p>
        ) : null}

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {space.capacity_max ? (
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{space.capacity_max.toLocaleString("en-US")}</span>
            </div>
          ) : null}
          {space.square_feet ? (
            <div className="flex items-center gap-1">
              <Maximize2 className="h-4 w-4" />
              <span>{space.square_feet.toLocaleString("en-US")} sq ft</span>
            </div>
          ) : null}
        </div>
      </div>

      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors self-center" />
    </Link>
  )
}

function ServiceItem({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-card/50 border border-border/50">
      <div className="text-primary">{icon}</div>
      <span className="text-sm font-medium">{title}</span>
    </div>
  )
}
