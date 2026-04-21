import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { BookingWidget } from "@/components/booking/booking-widget"
import { SectionHeader } from "@/components/sections/section-header"
import { FeatureCard } from "@/components/cards/feature-card"
import { 
  Bed, 
  Users, 
  Maximize2, 
  Check, 
  ChevronLeft,
  Wifi,
  Car,
  Coffee,
  Waves,
  Sparkles,
  ImageIcon
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"

interface RoomPageProps {
  params: Promise<{ slug: string }>
}

async function getRoom(slug: string) {
  const supabase = await createClient()
  const { data: room } = await supabase
    .from("rooms")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single()
  
  return room
}

async function getRelatedRooms(currentSlug: string) {
  const supabase = await createClient()
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .neq("slug", currentSlug)
    .eq("is_published", true)
    .limit(3)
  
  return rooms || []
}

export async function generateMetadata({ params }: RoomPageProps): Promise<Metadata> {
  const { slug } = await params
  const room = await getRoom(slug)
  
  if (!room) {
    return { title: "Room Not Found | The Galt House" }
  }
  
  return {
    title: `${room.name} | The Galt House Hotel`,
    description: room.description || room.short_description,
  }
}

// Fallback room data for demonstration
const fallbackRoom = {
  id: "1",
  name: "Premier King Suite",
  slug: "premier-king-suite",
  description: "Experience the pinnacle of comfort in our Premier King Suite. This expansive accommodation features a separate living area, plush king-sized bed, and floor-to-ceiling windows offering panoramic views of the Ohio River. The suite includes a wet bar, premium bath amenities, and exclusive concierge services to ensure an unforgettable stay.",
  short_description: "Expansive suite with panoramic river views",
  featured_image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80",
  images: [
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80",
    "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
    "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80",
    "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80",
  ],
  price_from: 289,
  size_sqft: 550,
  max_guests: 3,
  bed_type: "1 King Bed",
  amenities: [
    "Complimentary High-Speed WiFi",
    "Panoramic River Views",
    "Separate Living Area",
    "Wet Bar with Mini Fridge",
    "55\" Smart TV",
    "Premium Bath Amenities",
    "Plush Bathrobes & Slippers",
    "Keurig Coffee Maker",
    "In-Room Safe",
    "Iron & Ironing Board",
    "Soaking Tub",
    "24-Hour Room Service",
  ],
}

export default async function RoomDetailPage({ params }: RoomPageProps) {
  const { slug } = await params
  let room = await getRoom(slug)
  let relatedRooms = await getRelatedRooms(slug)
  
  // Use fallback data if no room found (for demonstration)
  if (!room) {
    if (slug === "premier-king-suite") {
      room = fallbackRoom
    } else {
      notFound()
    }
  }
  
  // Parse images if stored as JSON
  const images = Array.isArray(room.images) 
    ? room.images 
    : room.images 
      ? JSON.parse(room.images as string) 
      : [room.featured_image]
  
  const amenities = Array.isArray(room.amenities)
    ? room.amenities
    : room.amenities
      ? JSON.parse(room.amenities as string)
      : []

  return (
    <main className="pt-20">
      {/* Breadcrumb */}
      <div className="px-4 py-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <Link 
            href="/rooms" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to All Rooms
          </Link>
        </div>
      </div>

      {/* Room Header */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Image Gallery */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="aspect-[4/3] rounded-2xl overflow-hidden relative group">
                <Image
                  src={room.featured_image || images[0]}
                  alt={room.name}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-background/0 group-hover:bg-background/10 transition-colors" />
              </div>
              
              {/* Thumbnail Grid */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.slice(0, 4).map((img: string, i: number) => (
                    <button
                      key={i}
                      className="aspect-square rounded-lg overflow-hidden relative group border-2 border-transparent hover:border-primary transition-colors"
                    >
                      <Image
                        src={img}
                        alt={`${room.name} view ${i + 1}`}
                        fill
                        className="object-cover"
                      />
                      {i === 3 && images.length > 4 && (
                        <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                          <span className="text-sm font-medium">+{images.length - 4}</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Room Info */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 mb-4">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Premium Accommodation</span>
              </div>
              
              <h1 className="font-serif text-3xl md:text-4xl font-medium mb-4">{room.name}</h1>
              
              {/* Room Specs */}
              <div className="flex flex-wrap gap-6 mb-6 pb-6 border-b border-border">
                <div className="flex items-center gap-2">
                  <Maximize2 className="h-5 w-5 text-primary" />
                  <span>{room.size_sqft} sq ft</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  <span>Sleeps {room.max_guests}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Bed className="h-5 w-5 text-primary" />
                  <span>{room.bed_type}</span>
                </div>
              </div>
              
              {/* Price */}
              {room.price_from && (
                <div className="mb-6">
                  <p className="text-sm text-muted-foreground">Starting from</p>
                  <p className="text-3xl font-serif font-medium">
                    ${room.price_from}
                    <span className="text-lg text-muted-foreground">/night</span>
                  </p>
                </div>
              )}
              
              {/* Description */}
              <p className="text-muted-foreground leading-relaxed mb-8">
                {room.description}
              </p>
              
              {/* Quick Booking Widget */}
              <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
                <h3 className="font-medium mb-4">Check Availability</h3>
                <BookingWidget variant="sidebar" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Room Amenities"
            title="Everything You Need"
            description="This room includes all the amenities for a comfortable and luxurious stay."
            align="left"
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {amenities.map((amenity: string, i: number) => (
              <div 
                key={i}
                className="flex items-center gap-3 p-4 rounded-xl bg-card/50 border border-border/50"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span>{amenity}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Policies */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Good to Know"
            title="Room Policies"
            align="left"
          />
          
          <div className="grid md:grid-cols-3 gap-6">
            <PolicyCard
              title="Check-in / Check-out"
              items={["Check-in: 4:00 PM", "Check-out: 11:00 AM", "Early check-in upon request"]}
            />
            <PolicyCard
              title="Cancellation"
              items={["Free cancellation up to 48 hours", "Full refund available", "Flexible booking options"]}
            />
            <PolicyCard
              title="Additional Services"
              items={["Room service available 24/7", "Valet parking available", "Pet-friendly upon request"]}
            />
          </div>
        </div>
      </section>

      {/* Related Rooms */}
      {relatedRooms.length > 0 && (
        <section className="py-16 px-4 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <SectionHeader
              badge="You May Also Like"
              title="Similar Accommodations"
            />
            
            <div className="grid md:grid-cols-3 gap-8">
              {relatedRooms.map((relatedRoom: typeof fallbackRoom) => (
                <FeatureCard
                  key={relatedRoom.id}
                  title={relatedRoom.name}
                  description={relatedRoom.short_description}
                  image={relatedRoom.featured_image || "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80"}
                  href={`/rooms/${relatedRoom.slug}`}
                  price={relatedRoom.price_from ? `$${relatedRoom.price_from}/night` : undefined}
                  aspectRatio="landscape"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="py-16 px-4 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <SectionHeader
            title="Ready to Book This Room?"
            description="Secure your stay and enjoy Louisville's finest waterfront accommodations."
          />
          <BookingWidget className="mt-8" />
        </div>
      </section>
    </main>
  )
}

function PolicyCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
      <h4 className="font-medium mb-4">{title}</h4>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
