import { createClient } from "@/lib/supabase/server"
import { HeroSection } from "@/components/sections/hero-section"
import { SectionHeader } from "@/components/sections/section-header"
import { Clock, MapPin, Phone, ChevronRight, Wine, Utensils, Coffee, Music } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dining & Entertainment | The Galt House Hotel",
  description: "Explore our diverse dining venues featuring Kentucky cuisine, premium bourbon, craft cocktails, and live entertainment at Louisville's waterfront hotel.",
}

async function getDiningVenues() {
  const supabase = await createClient()
  const { data: venues } = await supabase
    .from("dining_venues")
    .select("*")
    .eq("is_published", true)
    .order("display_order")
  
  return venues || defaultDining
}

const defaultDining = [
  {
    id: "1",
    name: "Swizzle Restaurant",
    slug: "swizzle-restaurant",
    description: "Contemporary American cuisine featuring locally-sourced ingredients with a Kentucky twist. Our award-winning chefs create innovative dishes that celebrate the flavors of the region.",
    short_description: "Contemporary American cuisine with a Kentucky twist",
    featured_image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    cuisine_type: "American",
    price_range: "$$$",
    hours: { breakfast: "7AM - 10AM", lunch: "11AM - 2PM", dinner: "5PM - 10PM" },
    dress_code: "Smart Casual",
    reservation_required: true,
    is_featured: true,
  },
  {
    id: "2",
    name: "Walker's Exchange",
    slug: "walkers-exchange",
    description: "Classic steakhouse featuring prime cuts, fresh seafood, and an extensive wine list. The elegant atmosphere and impeccable service make it perfect for special occasions.",
    short_description: "Classic steakhouse with prime cuts and fine bourbon",
    featured_image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80",
    cuisine_type: "Steakhouse",
    price_range: "$$$$",
    hours: { dinner: "5PM - 10PM" },
    dress_code: "Business Casual",
    reservation_required: true,
    is_featured: true,
  },
  {
    id: "3",
    name: "Jockey Silks Bourbon Bar",
    slug: "jockey-silks-bourbon-bar",
    description: "Kentucky's largest bourbon bar featuring over 150 premium bourbons, craft cocktails, and small plates. Live music and Derby memorabilia create the ultimate Louisville experience.",
    short_description: "Premium bourbon selection and craft cocktails",
    featured_image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80",
    cuisine_type: "Bar & Lounge",
    price_range: "$$",
    hours: { daily: "11AM - 1AM" },
    dress_code: "Casual",
    reservation_required: false,
    is_featured: true,
  },
  {
    id: "4",
    name: "Thelma's Kitchen",
    slug: "thelmas-kitchen",
    description: "Comfort food with a Southern soul. Enjoy hearty breakfasts, homestyle lunches, and classic American dishes in a warm, welcoming atmosphere.",
    short_description: "Southern comfort food and homestyle favorites",
    featured_image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80",
    cuisine_type: "Southern",
    price_range: "$$",
    hours: { breakfast: "6AM - 11AM", lunch: "11AM - 3PM" },
    dress_code: "Casual",
    reservation_required: false,
    is_featured: false,
  },
  {
    id: "5",
    name: "The Conservatory",
    slug: "the-conservatory",
    description: "Elegant afternoon tea and light fare in a stunning glass-enclosed conservatory with panoramic river views. Perfect for a sophisticated break.",
    short_description: "Elegant afternoon tea with river views",
    featured_image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80",
    cuisine_type: "Cafe & Tea",
    price_range: "$$",
    hours: { daily: "2PM - 6PM" },
    dress_code: "Smart Casual",
    reservation_required: true,
    is_featured: false,
  },
  {
    id: "6",
    name: "Rivue Restaurant",
    slug: "rivue-restaurant",
    description: "Elevated dining on the 25th floor with 360-degree views of Louisville and the Ohio River. Seasonal menus showcase the best of Kentucky's culinary traditions.",
    short_description: "Rooftop dining with panoramic city views",
    featured_image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80",
    cuisine_type: "Fine Dining",
    price_range: "$$$$",
    hours: { dinner: "6PM - 11PM" },
    dress_code: "Formal",
    reservation_required: true,
    is_featured: true,
  },
]

const diningHighlights = [
  { icon: <Wine className="h-6 w-6" />, title: "150+ Bourbons", description: "Kentucky's largest collection" },
  { icon: <Utensils className="h-6 w-6" />, title: "6 Restaurants", description: "Diverse culinary options" },
  { icon: <Coffee className="h-6 w-6" />, title: "24/7 Service", description: "Room service available" },
  { icon: <Music className="h-6 w-6" />, title: "Live Music", description: "Nightly entertainment" },
]

export default async function DiningPage() {
  const venues = await getDiningVenues()
  const featuredVenues = venues.filter((v: typeof defaultDining[0]) => v.is_featured)
  const otherVenues = venues.filter((v: typeof defaultDining[0]) => !v.is_featured)

  return (
    <main>
      {/* Hero */}
      <HeroSection
        title="Savor Every Moment"
        subtitle="From farm-to-table cuisine to Kentucky's finest bourbon, discover exceptional dining experiences at The Galt House."
        backgroundImage="https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1920&q=80"
        showBooking={false}
        height="large"
        overlay="gradient"
      >
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="#venues"
            className="px-8 py-4 rounded-full bg-gold text-navy hover:bg-gold-light transition-colors font-medium shadow-lg"
          >
            Explore Venues
          </Link>
          <a
            href="tel:+15025895200"
            className="px-8 py-4 rounded-full border-2 border-white/50 text-white hover:bg-white/10 transition-colors font-medium backdrop-blur-sm"
          >
            Make a Reservation
          </a>
        </div>
      </HeroSection>

      {/* Highlights */}
      <section className="relative z-10 -mt-8 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 rounded-2xl bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl">
            {diningHighlights.map((item, i) => (
              <div key={i} className="flex flex-col items-center text-center p-4">
                <div className="text-primary mb-2">{item.icon}</div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Venues */}
      <section id="venues" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Featured Venues"
            title="Signature Dining Experiences"
            description="Discover our most celebrated restaurants and bars, each offering a unique culinary journey."
          />
          
          <div className="space-y-12">
            {featuredVenues.map((venue: typeof defaultDining[0], i: number) => (
              <DiningVenueCard key={venue.id} venue={venue} reverse={i % 2 === 1} />
            ))}
          </div>
        </div>
      </section>

      {/* Other Venues */}
      {otherVenues.length > 0 && (
        <section className="py-24 px-4 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            <SectionHeader
              badge="More Options"
              title="Additional Dining"
              description="Complete your culinary exploration with these delightful options."
            />
            
            <div className="grid md:grid-cols-2 gap-8">
              {otherVenues.map((venue: typeof defaultDining[0]) => (
                <SmallVenueCard key={venue.id} venue={venue} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bourbon Experience */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="aspect-square rounded-3xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=1200&q=80"
                  alt="Kentucky Bourbon"
                  width={600}
                  height={600}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 p-6 rounded-2xl bg-card/90 backdrop-blur-xl border border-border/50 shadow-xl">
                <p className="text-4xl font-serif font-medium text-primary">150+</p>
                <p className="text-sm text-muted-foreground">Premium Bourbons</p>
              </div>
            </div>
            
            <div className="order-1 lg:order-2">
              <SectionHeader
                badge="Kentucky Heritage"
                title="The Bourbon Experience"
                description="As Louisville's premier waterfront hotel, we're proud to offer one of Kentucky's most extensive bourbon collections. Our expert bartenders will guide you through tastings and help you discover new favorites."
                align="left"
              />
              
              <div className="space-y-4 mt-8">
                <BourbonFeature title="Guided Tastings" description="Expert-led bourbon flights and education" />
                <BourbonFeature title="Rare Selections" description="Access to limited releases and vintage bottles" />
                <BourbonFeature title="Craft Cocktails" description="Classic and innovative bourbon cocktails" />
              </div>
              
              <Link
                href="/dining/jockey-silks-bourbon-bar"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                Explore Jockey Silks
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Private Dining */}
      <section className="py-24 px-4 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <SectionHeader
            badge="Special Events"
            title="Private Dining"
            description="Host your next celebration in one of our elegant private dining rooms. From intimate gatherings to grand events, we'll create an unforgettable culinary experience."
          />
          
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <Link
              href="/meetings"
              className="px-8 py-4 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
            >
              Plan Your Event
            </Link>
            <a
              href="tel:+15025895200"
              className="px-8 py-4 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors font-medium"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}

function DiningVenueCard({ venue, reverse = false }: { venue: typeof defaultDining[0]; reverse?: boolean }) {
  const hours = venue.hours as Record<string, string>
  
  return (
    <div className={`grid lg:grid-cols-2 gap-8 items-center ${reverse ? "lg:flex-row-reverse" : ""}`}>
      <div className={reverse ? "lg:order-2" : ""}>
        <div className="aspect-[4/3] rounded-3xl overflow-hidden relative group">
          <Image
            src={venue.featured_image}
            alt={venue.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          
          {venue.cuisine_type && (
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-primary/90 text-primary-foreground text-sm font-medium">
              {venue.cuisine_type}
            </div>
          )}
        </div>
      </div>
      
      <div className={reverse ? "lg:order-1" : ""}>
        <div className="flex items-center gap-3 mb-4">
          <h3 className="font-serif text-2xl md:text-3xl font-medium">{venue.name}</h3>
          {venue.price_range && (
            <span className="text-primary font-medium">{venue.price_range}</span>
          )}
        </div>
        
        <p className="text-muted-foreground leading-relaxed mb-6">
          {venue.description}
        </p>
        
        {/* Details */}
        <div className="space-y-3 mb-6">
          {hours && Object.entries(hours).map(([period, time]) => (
            <div key={period} className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 text-primary" />
              <span className="capitalize">{period}:</span>
              <span className="text-muted-foreground">{time}</span>
            </div>
          ))}
          
          {venue.dress_code && (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">Dress Code: {venue.dress_code}</span>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap gap-4">
          <Link
            href={`/dining/${venue.slug}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            View Menu
            <ChevronRight className="h-4 w-4" />
          </Link>
          
          {venue.reservation_required && (
            <a
              href="tel:+15025895200"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors font-medium"
            >
              <Phone className="h-4 w-4" />
              Reserve
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function SmallVenueCard({ venue }: { venue: typeof defaultDining[0] }) {
  const hours = venue.hours as Record<string, string>
  
  return (
    <Link 
      href={`/dining/${venue.slug}`}
      className="group flex gap-6 p-6 rounded-2xl bg-card/50 border border-border/50 hover:border-primary/30 transition-all"
    >
      <div className="w-32 h-32 rounded-xl overflow-hidden flex-shrink-0">
        <Image
          src={venue.featured_image}
          alt={venue.name}
          width={128}
          height={128}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="font-serif text-lg font-medium">{venue.name}</h3>
          {venue.price_range && (
            <span className="text-primary text-sm">{venue.price_range}</span>
          )}
        </div>
        
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
          {venue.short_description}
        </p>
        
        {hours && Object.entries(hours).slice(0, 1).map(([period, time]) => (
          <div key={period} className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span className="capitalize">{period}:</span>
            <span>{time}</span>
          </div>
        ))}
      </div>
      
      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors self-center" />
    </Link>
  )
}

function BourbonFeature({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-card/50 border border-border/50">
      <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
      <div>
        <h4 className="font-medium">{title}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
