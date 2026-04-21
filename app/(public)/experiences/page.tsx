import { createClient } from "@/lib/supabase/server"
import { HeroSection } from "@/components/sections/hero-section"
import { SectionHeader } from "@/components/sections/section-header"
import { FeatureCard } from "@/components/cards/feature-card"
import { BookingWidget } from "@/components/booking/booking-widget"
import { 
  MapPin, 
  Clock, 
  Calendar,
  Wine,
  Waves,
  Building,
  Trophy,
  Music,
  Camera,
  ChevronRight
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Experiences | The Galt House Hotel",
  description: "Discover unforgettable Louisville experiences - bourbon trails, Kentucky Derby events, river cruises, and more at The Galt House Hotel.",
}

async function getExperiences() {
  const supabase = await createClient()
  const { data: experiences } = await supabase
    .from("experiences")
    .select("*")
    .eq("is_published", true)
    .order("display_order")
  
  return experiences || defaultExperiences
}

const defaultExperiences = [
  {
    id: "1",
    name: "Kentucky Bourbon Trail",
    slug: "bourbon-trail",
    description: "Embark on a journey through Kentucky's legendary bourbon heritage. Visit world-famous distilleries, learn the art of bourbon making, and enjoy exclusive tastings.",
    short_description: "Explore legendary distilleries and tastings",
    featured_image: "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=800&q=80",
    category: "Bourbon",
    duration: "Full Day",
    price_from: 150,
    is_featured: true,
  },
  {
    id: "2",
    name: "Kentucky Derby Experience",
    slug: "derby-experience",
    description: "Experience the greatest two minutes in sports at Churchill Downs. Our Derby packages include premium seating, mint juleps, and exclusive celebrations.",
    short_description: "Premium Derby packages at Churchill Downs",
    featured_image: "https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800&q=80",
    category: "Events",
    duration: "Seasonal",
    price_from: 500,
    is_featured: true,
  },
  {
    id: "3",
    name: "Ohio River Cruise",
    slug: "river-cruise",
    description: "Set sail on the beautiful Ohio River aboard a historic steamboat. Enjoy dinner cruises, sunset sails, and sightseeing tours with stunning city views.",
    short_description: "Scenic cruises on the Ohio River",
    featured_image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80",
    category: "Water",
    duration: "2-4 Hours",
    price_from: 75,
    is_featured: true,
  },
  {
    id: "4",
    name: "Louisville Food Tour",
    slug: "food-tour",
    description: "Taste your way through Louisville's vibrant culinary scene. From hot browns to bourbon balls, discover the flavors that make our city unique.",
    short_description: "Culinary journey through Louisville",
    featured_image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80",
    category: "Culinary",
    duration: "3 Hours",
    price_from: 85,
    is_featured: false,
  },
  {
    id: "5",
    name: "Historic Downtown Tour",
    slug: "downtown-tour",
    description: "Explore Louisville's rich history with guided tours of historic buildings, museums, and landmarks. Learn about our bourbon heritage and Civil War history.",
    short_description: "Guided tours of historic Louisville",
    featured_image: "https://images.unsplash.com/photo-1524813686514-a57563d77965?w=800&q=80",
    category: "Culture",
    duration: "2 Hours",
    price_from: 45,
    is_featured: false,
  },
  {
    id: "6",
    name: "Live Music & Entertainment",
    slug: "live-entertainment",
    description: "Louisville's music scene comes alive at night. Enjoy live performances at Fourth Street Live!, our Jockey Silks bar, and venues throughout the city.",
    short_description: "Nightly entertainment and live music",
    featured_image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
    category: "Entertainment",
    duration: "Evening",
    price_from: 0,
    is_featured: false,
  },
]

const categoryIcons: Record<string, React.ReactNode> = {
  Bourbon: <Wine className="h-5 w-5" />,
  Events: <Trophy className="h-5 w-5" />,
  Water: <Waves className="h-5 w-5" />,
  Culinary: <Camera className="h-5 w-5" />,
  Culture: <Building className="h-5 w-5" />,
  Entertainment: <Music className="h-5 w-5" />,
}

export default async function ExperiencesPage() {
  const experiences = await getExperiences()
  const featuredExperiences = experiences.filter((e: typeof defaultExperiences[0]) => e.is_featured)
  const otherExperiences = experiences.filter((e: typeof defaultExperiences[0]) => !e.is_featured)

  // Group other experiences by category
  const categories = otherExperiences.reduce((acc: Record<string, typeof defaultExperiences>, exp: typeof defaultExperiences[0]) => {
    const cat = exp.category || "Other"
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(exp)
    return acc
  }, {})

  return (
    <main>
      {/* Hero */}
      <HeroSection
        title="Unforgettable Louisville Experiences"
        subtitle="From bourbon trails to river cruises, discover the best of Kentucky with curated experiences at The Galt House."
        backgroundImage="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&q=80"
        showBooking={false}
        height="large"
        overlay="gradient"
      >
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="#experiences"
            className="px-8 py-4 rounded-full bg-gold text-navy hover:bg-gold-light transition-colors font-medium shadow-lg"
          >
            Explore Experiences
          </Link>
          <Link
            href="/offers"
            className="px-8 py-4 rounded-full border-2 border-white/50 text-white hover:bg-white/10 transition-colors font-medium backdrop-blur-sm"
          >
            View Packages
          </Link>
        </div>
      </HeroSection>

      {/* Featured Experiences */}
      <section id="experiences" className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Must-Do"
            title="Signature Experiences"
            description="These quintessential Louisville experiences are not to be missed during your stay."
          />
          
          <div className="grid md:grid-cols-3 gap-8">
            {featuredExperiences.map((exp: typeof defaultExperiences[0]) => (
              <ExperienceCard key={exp.id} experience={exp} featured />
            ))}
          </div>
        </div>
      </section>

      {/* Bourbon Experience Highlight */}
      <section className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <SectionHeader
                badge="Kentucky Heritage"
                title="The Bourbon Trail"
                description="Louisville is the Gateway to Bourbon Country. As the official starting point of the Kentucky Bourbon Trail, we offer unparalleled access to the world's finest distilleries."
                align="left"
              />
              
              <div className="space-y-4 mt-8">
                <TrailFeature
                  icon={<MapPin className="h-5 w-5 text-primary" />}
                  title="18 Distilleries"
                  description="From historic family operations to world-famous names"
                />
                <TrailFeature
                  icon={<Wine className="h-5 w-5 text-primary" />}
                  title="Exclusive Tastings"
                  description="Behind-the-scenes tours and rare bourbon samples"
                />
                <TrailFeature
                  icon={<Calendar className="h-5 w-5 text-primary" />}
                  title="Flexible Options"
                  description="Half-day, full-day, and multi-day itineraries"
                />
              </div>
              
              <Link
                href="/experiences/bourbon-trail"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                Plan Your Trail
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&q=80"
                      alt="Bourbon Barrels"
                      width={400}
                      height={500}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="aspect-square rounded-2xl overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&q=80"
                      alt="Bourbon Glass"
                      width={400}
                      height={400}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=600&q=80"
                      alt="Distillery"
                      width={400}
                      height={300}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Other Experiences by Category */}
      {Object.keys(categories).length > 0 && (
        <section className="py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <SectionHeader
              badge="More Adventures"
              title="Explore Louisville"
              description="Discover all the experiences that make Louisville a world-class destination."
            />
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {otherExperiences.map((exp: typeof defaultExperiences[0]) => (
                <ExperienceCard key={exp.id} experience={exp} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Derby Section */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent" />
        
        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="aspect-video rounded-3xl overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=1200&q=80"
                  alt="Kentucky Derby"
                  fill
                  className="object-cover"
                />
              </div>
              
              <div className="absolute -bottom-6 -left-6 p-6 rounded-2xl bg-card/90 backdrop-blur-xl border border-border/50 shadow-xl">
                <p className="text-sm text-muted-foreground">Official Hotel Partner</p>
                <p className="text-2xl font-serif font-medium text-primary">Kentucky Derby</p>
              </div>
            </div>
            
            <div className="order-1 lg:order-2">
              <SectionHeader
                badge="The Greatest Race"
                title="Kentucky Derby Experience"
                description="As the official hotel partner of Churchill Downs, The Galt House offers exclusive Derby packages that put you at the heart of this legendary event."
                align="left"
              />
              
              <ul className="space-y-3 mt-8">
                {["Premium grandstand seating", "Pre-race celebrations at the hotel", "Mint julep welcome reception", "Derby-themed dining experiences", "Transportation to Churchill Downs"].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              
              <Link
                href="/offers/derby-experience"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
              >
                View Derby Packages
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <SectionHeader
            badge="Start Planning"
            title="Book Your Louisville Adventure"
            description="Secure your stay and we'll help you create the perfect itinerary."
          />
          <BookingWidget className="mt-8" />
        </div>
      </section>
    </main>
  )
}

function ExperienceCard({ experience, featured = false }: { experience: typeof defaultExperiences[0]; featured?: boolean }) {
  const icon = categoryIcons[experience.category || ""] || <Camera className="h-5 w-5" />
  
  return (
    <div className="group relative bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={experience.featured_image}
          alt={experience.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm text-sm">
          {icon}
          <span>{experience.category}</span>
        </div>
        
        {experience.price_from > 0 && (
          <div className="absolute bottom-4 left-4">
            <p className="text-sm text-muted-foreground">From</p>
            <p className="text-xl font-serif font-medium">${experience.price_from}</p>
          </div>
        )}
        
        {experience.duration && (
          <div className="absolute bottom-4 right-4 flex items-center gap-1 px-2 py-1 rounded-full bg-background/80 backdrop-blur-sm text-xs">
            <Clock className="h-3 w-3" />
            {experience.duration}
          </div>
        )}
      </div>
      
      <div className="p-6">
        <h3 className="font-serif text-xl font-medium mb-2">{experience.name}</h3>
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{experience.short_description}</p>
        
        <Link
          href={`/experiences/${experience.slug}`}
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
        >
          Learn More
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}

function TrailFeature({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex items-start gap-4 p-4 rounded-xl bg-card/50 border border-border/50">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div>
        <h4 className="font-medium">{title}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
