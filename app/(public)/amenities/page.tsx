import { createClient } from "@/lib/supabase/server"
import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { 
  Waves, 
  Dumbbell, 
  Car, 
  Wifi, 
  Coffee, 
  Utensils,
  Sparkles,
  Clock,
  MapPin,
  ChevronRight
} from "lucide-react"
import { SectionHeader } from "@/components/sections/section-header"

export const metadata: Metadata = {
  title: "Amenities | The Galt House Hotel",
  description: "Discover world-class amenities at The Galt House - Louisville's premier waterfront hotel featuring pools, fitness center, dining, and more.",
}

// Mock data for initial display
const mockAmenities = [
  {
    id: "1",
    name: "Rooftop Pool & Sundeck",
    slug: "rooftop-pool",
    short_description: "Take in breathtaking views of the Ohio River and Louisville skyline from our stunning rooftop pool.",
    category: "Recreation",
    hours: { open: "6:00 AM", close: "10:00 PM" },
    location: "Suite Tower, 25th Floor",
    featured_image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop",
    icon: "pool",
    is_featured: true,
  },
  {
    id: "2",
    name: "Fitness Center",
    slug: "fitness-center",
    short_description: "State-of-the-art equipment and 24-hour access for guests who want to maintain their wellness routine.",
    category: "Wellness",
    hours: { open: "24 Hours", close: "" },
    location: "Rivue Tower, 2nd Floor",
    featured_image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=600&fit=crop",
    icon: "gym",
    is_featured: true,
  },
  {
    id: "3",
    name: "Valet Parking",
    slug: "valet-parking",
    short_description: "Convenient valet parking service available at the main entrance for all hotel guests.",
    category: "Services",
    hours: { open: "24 Hours", close: "" },
    location: "Main Entrance",
    featured_image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop",
    icon: "car",
    is_featured: false,
  },
  {
    id: "4",
    name: "High-Speed WiFi",
    slug: "wifi",
    short_description: "Complimentary high-speed wireless internet throughout the hotel for all guests.",
    category: "Technology",
    hours: { open: "24 Hours", close: "" },
    location: "Hotel-wide",
    featured_image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop",
    icon: "wifi",
    is_featured: false,
  },
  {
    id: "5",
    name: "Concierge Services",
    slug: "concierge",
    short_description: "Our expert concierge team is available to assist with reservations, recommendations, and special requests.",
    category: "Services",
    hours: { open: "7:00 AM", close: "11:00 PM" },
    location: "Main Lobby",
    featured_image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop",
    icon: "concierge",
    is_featured: true,
  },
  {
    id: "6",
    name: "Business Center",
    slug: "business-center",
    short_description: "Fully equipped business center with printing, copying, and private meeting spaces.",
    category: "Business",
    hours: { open: "6:00 AM", close: "10:00 PM" },
    location: "Rivue Tower, Lobby Level",
    featured_image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop",
    icon: "business",
    is_featured: false,
  },
  {
    id: "7",
    name: "Spa Services",
    slug: "spa",
    short_description: "Indulge in relaxation with our in-room spa treatments and wellness services.",
    category: "Wellness",
    hours: { open: "9:00 AM", close: "8:00 PM" },
    location: "In-Room Service",
    featured_image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&fit=crop",
    icon: "spa",
    is_featured: true,
  },
  {
    id: "8",
    name: "Room Service",
    slug: "room-service",
    short_description: "24-hour in-room dining featuring selections from our renowned restaurants.",
    category: "Dining",
    hours: { open: "24 Hours", close: "" },
    location: "In-Room",
    featured_image: "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=800&h=600&fit=crop",
    icon: "dining",
    is_featured: false,
  },
]

const iconMap: Record<string, React.ElementType> = {
  pool: Waves,
  gym: Dumbbell,
  car: Car,
  wifi: Wifi,
  concierge: Coffee,
  business: Coffee,
  spa: Sparkles,
  dining: Utensils,
}

const categories = ["All", "Recreation", "Wellness", "Services", "Technology", "Business", "Dining"]

export default async function AmenitiesPage() {
  const supabase = await createClient()
  
  const { data: amenities } = await supabase
    .from("amenities")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true })

  const displayAmenities = amenities && amenities.length > 0 ? amenities : mockAmenities
  const featuredAmenities = displayAmenities.filter((a: any) => a.is_featured)

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1920&h=1080&fit=crop"
            alt="Galt House Pool"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">World-Class Amenities</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-foreground mb-6 text-balance">
            Experience <span className="text-primary">Exceptional</span> Comfort
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            From our rooftop pool overlooking the Ohio River to our state-of-the-art fitness center, 
            every amenity is designed for your comfort and convenience.
          </p>
        </div>
      </section>

      {/* Featured Amenities */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Featured"
            title="Signature Amenities"
            description="Our most beloved amenities that make your stay unforgettable"
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {featuredAmenities.map((amenity: any, index: number) => {
              const IconComponent = iconMap[amenity.icon] || Sparkles
              return (
                <div
                  key={amenity.id}
                  className="group relative bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all duration-500"
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <Image
                      src={amenity.featured_image}
                      alt={amenity.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                    
                    {/* Icon Badge */}
                    <div className="absolute top-4 left-4 w-12 h-12 rounded-xl bg-primary/90 backdrop-blur-sm flex items-center justify-center">
                      <IconComponent className="w-6 h-6 text-primary-foreground" />
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-serif text-foreground mb-2">{amenity.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {amenity.short_description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{amenity.hours?.open || "24 Hours"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate">{amenity.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* All Amenities Grid */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Complete List"
            title="All Hotel Amenities"
            description="Everything you need for a perfect stay"
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {displayAmenities.map((amenity: any) => {
              const IconComponent = iconMap[amenity.icon] || Sparkles
              return (
                <div
                  key={amenity.id}
                  className="group flex gap-4 p-6 bg-card rounded-xl border border-border/50 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                >
                  <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <IconComponent className="w-7 h-7 text-primary" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-foreground">{amenity.name}</h3>
                      <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                        {amenity.category}
                      </span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {amenity.short_description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{amenity.hours?.open || "24 Hours"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{amenity.location}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-6">
            Ready to Experience Louisville{"'"}s Finest?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Book your stay and enjoy all the amenities The Galt House has to offer.
          </p>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
          >
            Book Your Stay
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </main>
  )
}
