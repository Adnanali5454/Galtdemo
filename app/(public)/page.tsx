import { Suspense } from "react"
import { HeroSection } from "@/components/sections/hero-section"
import { SectionHeader } from "@/components/sections/section-header"
import { FeatureCard } from "@/components/cards/feature-card"
import { TestimonialCard } from "@/components/cards/testimonial-card"
import { BookingWidget } from "@/components/booking/booking-widget"
import { createClient } from "@/lib/supabase/server"
import { getSiteSettings } from "@/lib/site-settings"
import { 
  Sparkles, 
  MapPin, 
  Clock, 
  Phone,
  Utensils,
  Bed,
  Calendar,
  Heart,
  Star,
  Waves,
  Wine,
  Building
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"

// Fetch data from Supabase with fallback to static data
async function getHomePageData() {
  const supabase = await createClient()
  
  // Fetch featured rooms
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("is_featured", true)
    .eq("is_published", true)
    .order("display_order")
    .limit(4)
  
  // Fetch featured dining venues
  const { data: dining } = await supabase
    .from("dining_venues")
    .select("*")
    .eq("is_featured", true)
    .eq("is_published", true)
    .order("display_order")
    .limit(3)
  
  // Fetch testimonials
  const { data: testimonials } = await supabase
    .from("testimonials")
    .select("*")
    .eq("is_featured", true)
    .eq("is_published", true)
    .order("display_order")
    .limit(3)
  
  // Fetch special offers
  const { data: offers } = await supabase
    .from("special_offers")
    .select("*")
    .eq("is_featured", true)
    .eq("is_published", true)
    .order("display_order")
    .limit(2)

  return {
    rooms: rooms || defaultRooms,
    dining: dining || defaultDining,
    testimonials: testimonials || defaultTestimonials,
    offers: offers || defaultOffers,
  }
}

// Default data as fallback
const defaultRooms = [
  {
    id: "1",
    name: "Premier King Suite",
    slug: "premier-king-suite",
    short_description: "Spacious suite with panoramic river views and modern amenities",
    featured_image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
    price_from: 289,
  },
  {
    id: "2",
    name: "Riverview Double",
    slug: "riverview-double",
    short_description: "Comfortable room overlooking the beautiful Ohio River",
    featured_image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80",
    price_from: 199,
  },
  {
    id: "3",
    name: "Executive Suite",
    slug: "executive-suite",
    short_description: "Elegant suite perfect for business travelers",
    featured_image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
    price_from: 349,
  },
  {
    id: "4",
    name: "Presidential Suite",
    slug: "presidential-suite",
    short_description: "Our most luxurious accommodation with unparalleled views",
    featured_image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80",
    price_from: 599,
  },
]

const defaultDining = [
  {
    id: "1",
    name: "Swizzle Restaurant",
    slug: "swizzle-restaurant",
    short_description: "Contemporary American cuisine with a Kentucky twist",
    featured_image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    cuisine_type: "American",
  },
  {
    id: "2",
    name: "Walker's Exchange",
    slug: "walkers-exchange",
    short_description: "Classic steakhouse featuring prime cuts and fine bourbon",
    featured_image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80",
    cuisine_type: "Steakhouse",
  },
  {
    id: "3",
    name: "Jockey Silks Bourbon Bar",
    slug: "jockey-silks-bourbon-bar",
    short_description: "Premium bourbon selection and craft cocktails",
    featured_image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80",
    cuisine_type: "Bar & Lounge",
  },
]

const defaultTestimonials = [
  {
    id: "1",
    guest_name: "Sarah Mitchell",
    guest_location: "Chicago, IL",
    content: "An absolutely stunning hotel with impeccable service. The river views from our suite were breathtaking, and the staff made our anniversary trip unforgettable.",
    rating: 5,
  },
  {
    id: "2",
    guest_name: "James Thompson",
    guest_location: "Nashville, TN",
    content: "The perfect blend of Southern hospitality and modern luxury. The bourbon bar alone is worth the visit. We'll definitely be returning for the Kentucky Derby!",
    rating: 5,
  },
  {
    id: "3",
    guest_name: "Emily Rodriguez",
    guest_location: "Atlanta, GA",
    content: "Hosted our company retreat here and everything exceeded expectations. The meeting spaces are top-notch and the catering was exceptional.",
    rating: 5,
  },
]

const defaultOffers = [
  {
    id: "1",
    name: "Bourbon Trail Package",
    slug: "bourbon-trail-package",
    short_description: "Experience Kentucky's finest with distillery tours and exclusive tastings",
    featured_image: "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=800&q=80",
    discount_type: "percentage",
    discount_value: 15,
  },
  {
    id: "2",
    name: "Derby Experience",
    slug: "derby-experience",
    short_description: "The ultimate Kentucky Derby package with premium seating and celebrations",
    featured_image: "https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800&q=80",
    discount_type: "value",
    discount_value: 200,
  },
]

export default async function HomePage() {
  const [{ rooms, dining, testimonials, offers }, settings] = await Promise.all([
    getHomePageData(),
    getSiteSettings(),
  ])

  const heroImage =
    settings.home_hero_image ||
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80"
  const heroVideo = settings.home_hero_video || undefined
  const aboutImg1 = settings.home_about_image_1
  const aboutImg2 = settings.home_about_image_2
  const aboutImg3 = settings.home_about_image_3
  const meetingsImg =
    settings.home_meetings_image ||
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80"

  const partners = [
    {
      name: settings.partner_kentucky_derby_name || "Kentucky Oaks & Derby",
      image: settings.partner_kentucky_derby_image,
      label: settings.partner_kentucky_derby || "Official Hotel of the Kentucky Oaks & Derby",
    },
    {
      name: settings.partner_louisville_athletics_name || "Louisville Athletics",
      image: settings.partner_louisville_athletics_image,
      label:
        settings.partner_louisville_athletics ||
        "Official Hotel of Louisville Athletics",
    },
    {
      name: settings.partner_louisville_kings_name || "Louisville Kings",
      image: settings.partner_louisville_kings_image,
      label: settings.partner_louisville_kings || "Official Hotel of Louisville Kings",
    },
  ].filter((p) => p.image)

  return (
    <main className="relative">
      {/* Hero Section */}
      <HeroSection
        title={settings.hero_title || "Louisville's Legendary Waterfront Hotel"}
        subtitle={
          settings.hero_subtitle ||
          "Experience unparalleled hospitality where Kentucky bourbon heritage meets contemporary luxury on the banks of the Ohio River."
        }
        backgroundImage={heroImage}
        backgroundVideo={heroVideo}
        showBooking={true}
        synxisBaseUrl={settings.booking_url || undefined}
        synxisChainId={settings.synexis_chain_id || undefined}
        synxisHotelId={settings.synexis_hotel_id || undefined}
      />

      {/* Stats Bar */}
      <section className="relative z-10 -mt-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl">
            <StatItem icon={<Bed className="h-5 w-5" />} value="1,310" label="Guest Rooms" />
            <StatItem icon={<Building className="h-5 w-5" />} value="130,000" label="Sq Ft Event Space" />
            <StatItem icon={<Utensils className="h-5 w-5" />} value="5+" label="Dining Venues" />
            <StatItem icon={<Star className="h-5 w-5" />} value="4.7" label="Guest Rating" />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <SectionHeader
                badge="Our Story"
                title="A Legacy of Louisville Hospitality"
                description="Since 1835, The Galt House has been welcoming guests to the banks of the Ohio River. Today, as Louisville's only waterfront hotel, we continue that tradition with modern luxury and timeless service."
                align="left"
              />
              
              <div className="grid grid-cols-2 gap-6 mt-8">
                <FeatureItem
                  icon={<Waves className="h-5 w-5 text-primary" />}
                  title="Waterfront Views"
                  description="Stunning Ohio River panoramas"
                />
                <FeatureItem
                  icon={<Wine className="h-5 w-5 text-primary" />}
                  title="Bourbon Heritage"
                  description="Kentucky's finest spirits"
                />
                <FeatureItem
                  icon={<Calendar className="h-5 w-5 text-primary" />}
                  title="Derby Partner"
                  description="Official hotel of the Derby"
                />
                <FeatureItem
                  icon={<Heart className="h-5 w-5 text-primary" />}
                  title="Southern Charm"
                  description="Legendary hospitality"
                />
              </div>
              
              <Link
                href="/about"
                className="inline-flex items-center gap-2 mt-8 text-primary hover:text-primary/80 transition-colors font-medium"
              >
                Discover Our History
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
            
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  {aboutImg1 ? (
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={aboutImg1}
                        alt="The Galt House — historic exterior"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                </div>
                <div className="space-y-4 pt-8">
                  {aboutImg2 ? (
                    <div className="aspect-square rounded-2xl overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={aboutImg2}
                        alt="The Conservatory lobby"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                  {aboutImg3 ? (
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={aboutImg3}
                        alt="Whiskey Row, Louisville"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Floating accent */}
              <div className="absolute -bottom-4 -left-4 w-32 h-32 border-2 border-primary/30 rounded-2xl -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Rooms Section */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Accommodations"
            title="Your Perfect Room Awaits"
            description="From cozy guest rooms to expansive suites, each space is designed for comfort with stunning river or city views."
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {rooms.map((room: typeof defaultRooms[0]) => (
              <FeatureCard
                key={room.id}
                title={room.name}
                description={room.short_description}
                image={room.featured_image || "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80"}
                href={`/rooms/${room.slug}`}
                price={room.price_from ? `$${room.price_from}/night` : undefined}
                aspectRatio="portrait"
              />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link
              href="/rooms"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium shadow-lg shadow-primary/25"
            >
              View All Rooms
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Dining Section */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Culinary Experiences"
            title="Savor Every Moment"
            description="From fine dining to casual fare, our restaurants and bars offer unforgettable culinary journeys."
          />
          
          <div className="grid md:grid-cols-3 gap-8">
            {dining.map((venue: typeof defaultDining[0]) => (
              <FeatureCard
                key={venue.id}
                title={venue.name}
                description={venue.short_description}
                image={venue.featured_image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80"}
                href={`/dining/${venue.slug}`}
                badge={venue.cuisine_type}
                aspectRatio="landscape"
                size="lg"
              />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link
              href="/dining"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors font-medium"
            >
              Explore All Dining
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Official Partners */}
      {partners.length > 0 && (
        <section className="py-20 px-4 bg-secondary text-secondary-foreground">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <p className="inline-block px-4 py-1 rounded-full bg-primary/20 text-primary text-xs font-semibold tracking-widest uppercase mb-4">
                Official Partnerships
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-medium">
                Proudly Partnered With Louisville&apos;s Best
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {partners.map((p) => (
                <div
                  key={p.name}
                  className="flex flex-col items-center text-center p-8 rounded-2xl bg-white/5 border border-white/10"
                >
                  <div className="w-32 h-32 mb-5 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.image!}
                      alt={p.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <h3 className="font-serif text-xl font-medium mb-2">{p.name}</h3>
                  <p className="text-sm text-white/70 leading-relaxed">{p.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Special Offers */}
      {offers.length > 0 && (
        <section className="py-24 px-4 bg-primary/5">
          <div className="max-w-7xl mx-auto">
            <SectionHeader
              badge="Special Offers"
              title="Exclusive Packages"
              description="Take advantage of our curated packages for an enhanced Louisville experience."
            />
            
            <div className="grid md:grid-cols-2 gap-8">
              {offers.map((offer: typeof defaultOffers[0]) => (
                <div
                  key={offer.id}
                  className="group relative overflow-hidden rounded-3xl bg-card border border-border/50"
                >
                  <div className="grid md:grid-cols-2">
                    <div className="aspect-square md:aspect-auto relative">
                      <Image
                        src={offer.featured_image || "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=800&q=80"}
                        alt={offer.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="p-8 flex flex-col justify-center">
                      {offer.discount_value && (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium w-fit mb-4">
                          <Sparkles className="h-4 w-4" />
                          Save {offer.discount_type === "percentage" ? `${offer.discount_value}%` : `$${offer.discount_value}`}
                        </div>
                      )}
                      <h3 className="font-serif text-2xl font-medium mb-3">{offer.name}</h3>
                      <p className="text-muted-foreground mb-6">{offer.short_description}</p>
                      <Link
                        href={`/offers/${offer.slug}`}
                        className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium"
                      >
                        Learn More
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Meetings & Events */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meetingsImg}
                  alt="Galt House event space"
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Floating stats card */}
              <div className="absolute -bottom-6 -right-6 p-6 rounded-2xl bg-card/90 backdrop-blur-xl border border-border/50 shadow-xl">
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-serif font-medium text-primary">50+</p>
                    <p className="text-sm text-muted-foreground">Event Spaces</p>
                  </div>
                  <div className="w-px h-12 bg-border" />
                  <div className="text-center">
                    <p className="text-3xl font-serif font-medium text-primary">3,000</p>
                    <p className="text-sm text-muted-foreground">Max Capacity</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="order-1 lg:order-2">
              <SectionHeader
                badge="Meetings & Events"
                title="Where Memorable Moments Are Made"
                description="With over 130,000 square feet of flexible event space, The Galt House offers the perfect venue for conferences, galas, and celebrations of all sizes."
                align="left"
              />
              
              <div className="space-y-4 mt-8">
                <EventFeature title="Corporate Meetings" description="State-of-the-art technology and professional services" />
                <EventFeature title="Weddings & Receptions" description="Romantic waterfront venues and expert planning" />
                <EventFeature title="Social Events" description="Unforgettable celebrations with stunning views" />
              </div>
              
              <div className="flex flex-wrap gap-4 mt-8">
                <Link
                  href="/meetings"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
                >
                  Plan Your Meeting
                </Link>
                <Link
                  href="/weddings"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors font-medium"
                >
                  Explore Weddings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Guest Stories"
            title="What Our Guests Say"
            description="Don't just take our word for it - hear from those who've experienced The Galt House hospitality."
          />
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial: typeof defaultTestimonials[0]) => (
              <TestimonialCard
                key={testimonial.id}
                content={testimonial.content}
                guestName={testimonial.guest_name}
                guestLocation={testimonial.guest_location}
                rating={testimonial.rating}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Location / Contact */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <SectionHeader
                badge="Visit Us"
                title="In the Heart of Louisville"
                description="Perfectly positioned on the Ohio River waterfront, steps from downtown attractions, bourbon distilleries, and Churchill Downs."
                align="left"
              />
              
              <div className="space-y-6 mt-8">
                <ContactItem
                  icon={<MapPin className="h-5 w-5 text-primary" />}
                  title="Address"
                  content="140 N Fourth Street, Louisville, KY 40202"
                />
                <ContactItem
                  icon={<Phone className="h-5 w-5 text-primary" />}
                  title="Reservations"
                  content="(502) 589-5200"
                />
                <ContactItem
                  icon={<Clock className="h-5 w-5 text-primary" />}
                  title="Check-in / Check-out"
                  content="4:00 PM / 11:00 AM"
                />
              </div>
              
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                Get Directions
              </Link>
            </div>
            
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-muted">
              {/* Map placeholder - in production, integrate with Google Maps or Mapbox */}
              <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
                <div className="text-center p-8">
                  <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">Interactive map coming soon</p>
                  <a
                    href="https://maps.google.com/?q=140+N+Fourth+Street,+Louisville,+KY+40202"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-4 text-primary hover:underline"
                  >
                    Open in Google Maps
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <SectionHeader
            badge="Ready to Experience"
            title="Begin Your Louisville Adventure"
            description="Book your stay at The Galt House and discover why we've been Louisville's premier waterfront destination for nearly 200 years."
          />
          
          <BookingWidget className="mt-8" />
        </div>
      </section>
    </main>
  )
}

// Helper Components
function StatItem({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center text-center p-4">
      <div className="text-primary mb-2">{icon}</div>
      <p className="text-2xl md:text-3xl font-serif font-medium">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

function FeatureItem({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="p-4 rounded-xl bg-card/50 border border-border/50">
      <div className="mb-2">{icon}</div>
      <h4 className="font-medium mb-1">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}

function EventFeature({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 transition-colors">
      <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
      <div>
        <h4 className="font-medium">{title}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

function ContactItem({ icon, title, content }: { icon: React.ReactNode; title: string; content: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="font-medium">{content}</p>
      </div>
    </div>
  )
}
