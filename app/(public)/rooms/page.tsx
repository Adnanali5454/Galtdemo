import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { HeroSection } from "@/components/sections/hero-section"
import { SectionHeader } from "@/components/sections/section-header"
import { FeatureCard } from "@/components/cards/feature-card"
import { BookingWidget } from "@/components/booking/booking-widget"
import { Bed, Users, Maximize2, Wifi, Car, Coffee, Waves, Sparkles } from "lucide-react"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Rooms & Suites | The Galt House Hotel",
  description: "Discover our luxurious accommodations with stunning Ohio River views. From cozy guest rooms to expansive suites, find your perfect Louisville retreat.",
}

async function getRooms() {
  const supabase = await createClient()
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("is_published", true)
    .order("display_order")
  
  return rooms || defaultRooms
}

const defaultRooms = [
  {
    id: "1",
    name: "Standard King Room",
    slug: "standard-king",
    description: "A comfortable retreat featuring a king-sized bed, work desk, and city views.",
    short_description: "Comfortable room with king bed and city views",
    featured_image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
    price_from: 169,
    size_sqft: 325,
    max_guests: 2,
    bed_type: "1 King Bed",
    amenities: ["Free WiFi", "Flat Screen TV", "Mini Fridge", "Coffee Maker", "Iron & Board"],
    is_featured: false,
  },
  {
    id: "2",
    name: "Riverview Double Queen",
    slug: "riverview-double-queen",
    description: "Spacious room with two queen beds and beautiful Ohio River views.",
    short_description: "Spacious room with river views and two queen beds",
    featured_image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80",
    price_from: 199,
    size_sqft: 400,
    max_guests: 4,
    bed_type: "2 Queen Beds",
    amenities: ["Free WiFi", "River View", "Flat Screen TV", "Mini Fridge", "Coffee Maker"],
    is_featured: true,
  },
  {
    id: "3",
    name: "Premier King Suite",
    slug: "premier-king-suite",
    description: "Expansive suite with separate living area, king bed, and panoramic river views.",
    short_description: "Expansive suite with panoramic river views",
    featured_image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
    price_from: 289,
    size_sqft: 550,
    max_guests: 3,
    bed_type: "1 King Bed",
    amenities: ["Free WiFi", "Panoramic View", "Living Area", "Wet Bar", "Soaking Tub"],
    is_featured: true,
  },
  {
    id: "4",
    name: "Executive Suite",
    slug: "executive-suite",
    description: "Elegant suite perfect for business travelers with dedicated workspace and premium amenities.",
    short_description: "Elegant suite ideal for business travelers",
    featured_image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80",
    price_from: 349,
    size_sqft: 650,
    max_guests: 2,
    bed_type: "1 King Bed",
    amenities: ["Free WiFi", "Executive Desk", "Meeting Table", "Premium View", "Concierge Service"],
    is_featured: true,
  },
  {
    id: "5",
    name: "Family Suite",
    slug: "family-suite",
    description: "Perfect for families with connecting rooms, multiple beds, and kid-friendly amenities.",
    short_description: "Ideal for families with connecting rooms",
    featured_image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80",
    price_from: 399,
    size_sqft: 750,
    max_guests: 6,
    bed_type: "1 King + 2 Queens",
    amenities: ["Free WiFi", "Connecting Rooms", "Mini Kitchen", "Game Console", "Kid Amenities"],
    is_featured: false,
  },
  {
    id: "6",
    name: "Presidential Suite",
    slug: "presidential-suite",
    description: "Our most luxurious accommodation featuring unparalleled views, premium furnishings, and exclusive services.",
    short_description: "Ultimate luxury with unparalleled views",
    featured_image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80",
    price_from: 599,
    size_sqft: 1200,
    max_guests: 4,
    bed_type: "1 King Bed",
    amenities: ["Butler Service", "Private Dining", "Jacuzzi", "Panoramic Views", "VIP Amenities"],
    is_featured: true,
  },
]

const roomAmenities = [
  { icon: <Wifi className="h-5 w-5" />, label: "High-Speed WiFi" },
  { icon: <Car className="h-5 w-5" />, label: "Valet Parking" },
  { icon: <Coffee className="h-5 w-5" />, label: "In-Room Coffee" },
  { icon: <Waves className="h-5 w-5" />, label: "Pool Access" },
]

export default async function RoomsPage() {
  const rooms = await getRooms()
  
  const featuredRooms = rooms.filter((r: typeof defaultRooms[0]) => r.is_featured)
  const standardRooms = rooms.filter((r: typeof defaultRooms[0]) => !r.is_featured)

  return (
    <main>
      {/* Hero */}
      <HeroSection
        title="Your Perfect Room Awaits"
        subtitle="From cozy retreats to expansive suites, discover accommodations designed for comfort with stunning river or city views."
        backgroundImage="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=1920&q=80"
        showBooking={false}
        height="large"
        overlay="gradient"
      >
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="#rooms"
            className="px-8 py-4 rounded-full bg-gold text-navy hover:bg-gold-light transition-colors font-medium shadow-lg"
          >
            Browse All Rooms
          </Link>
          <Link
            href="/booking"
            className="px-8 py-4 rounded-full border-2 border-white/50 text-white hover:bg-white/10 transition-colors font-medium backdrop-blur-sm"
          >
            Check Availability
          </Link>
        </div>
      </HeroSection>

      {/* Room Amenities Bar */}
      <section className="relative z-10 -mt-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 rounded-2xl bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl">
            {roomAmenities.map((amenity, i) => (
              <div key={i} className="flex items-center justify-center gap-3 text-center">
                <div className="text-primary">{amenity.icon}</div>
                <span className="text-sm font-medium">{amenity.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Suites */}
      <section id="rooms" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Featured"
            title="Premium Suites & Accommodations"
            description="Experience elevated luxury in our most sought-after rooms with premium amenities and breathtaking views."
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredRooms.map((room: typeof defaultRooms[0]) => (
              <RoomCard key={room.id} room={room} featured />
            ))}
          </div>
        </div>
      </section>

      {/* Standard Rooms */}
      {standardRooms.length > 0 && (
        <section className="py-24 px-4 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <SectionHeader
              badge="Comfortable Stays"
              title="Guest Rooms"
              description="Thoughtfully designed rooms offering all the essentials for a restful Louisville stay."
            />
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {standardRooms.map((room: typeof defaultRooms[0]) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Room Comparison / Features */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="What's Included"
            title="Every Room Features"
            description="No matter which room you choose, enjoy these complimentary amenities and services."
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureBox
              icon={<Wifi className="h-6 w-6" />}
              title="High-Speed WiFi"
              description="Complimentary high-speed internet throughout your stay"
            />
            <FeatureBox
              icon={<Coffee className="h-6 w-6" />}
              title="Premium Coffee"
              description="In-room Keurig coffee maker with premium selections"
            />
            <FeatureBox
              icon={<Sparkles className="h-6 w-6" />}
              title="Daily Housekeeping"
              description="Professional cleaning and turndown service"
            />
            <FeatureBox
              icon={<Waves className="h-6 w-6" />}
              title="Pool & Fitness"
              description="Access to rooftop pool and 24-hour fitness center"
            />
          </div>
        </div>
      </section>

      {/* Booking CTA */}
      <section className="py-24 px-4 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <SectionHeader
            badge="Ready to Book?"
            title="Find Your Perfect Room"
            description="Check availability and secure the best rates when you book directly with us."
          />
          <BookingWidget className="mt-8" />
        </div>
      </section>
    </main>
  )
}

// Room Card Component
function RoomCard({ room, featured = false }: { room: typeof defaultRooms[0]; featured?: boolean }) {
  return (
    <div className="group relative bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all hover:shadow-xl">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={room.featured_image}
          alt={room.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        
        {featured && (
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-medium">
            Featured
          </div>
        )}
        
        {room.price_from && (
          <div className="absolute bottom-4 left-4">
            <p className="text-sm text-white/70">From</p>
            <p className="text-2xl font-serif font-medium text-white drop-shadow-lg">${room.price_from}<span className="text-sm text-white/70">/night</span></p>
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className="p-6">
        <h3 className="font-serif text-xl font-medium mb-2">{room.name}</h3>
        <p className="text-muted-foreground text-sm mb-4">{room.short_description}</p>
        
        {/* Room specs */}
        <div className="flex flex-wrap gap-4 mb-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Maximize2 className="h-4 w-4" />
            <span>{room.size_sqft} sq ft</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>Up to {room.max_guests}</span>
          </div>
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4" />
            <span>{room.bed_type}</span>
          </div>
        </div>
        
        {/* Amenities preview */}
        {room.amenities && (
          <div className="flex flex-wrap gap-2 mb-4">
            {(room.amenities as string[]).slice(0, 3).map((amenity, i) => (
              <span key={i} className="px-2 py-1 rounded-full bg-muted text-xs">
                {amenity}
              </span>
            ))}
            {(room.amenities as string[]).length > 3 && (
              <span className="px-2 py-1 rounded-full bg-muted text-xs">
                +{(room.amenities as string[]).length - 3} more
              </span>
            )}
          </div>
        )}
        
        <Link
          href={`/rooms/${room.slug}`}
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
        >
          View Details
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
      </div>
    </div>
  )
}

function FeatureBox({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-6 rounded-2xl bg-card/50 border border-border/50 text-center hover:border-primary/30 transition-colors">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
        {icon}
      </div>
      <h4 className="font-medium mb-2">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
