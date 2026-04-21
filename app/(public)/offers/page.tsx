import { createClient } from "@/lib/supabase/server"
import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { 
  Tag, 
  Calendar, 
  Clock,
  Gift,
  Percent,
  ChevronRight,
  Sparkles,
  Star
} from "lucide-react"
import { SectionHeader } from "@/components/sections/section-header"

export const metadata: Metadata = {
  title: "Special Offers | The Galt House Hotel",
  description: "Discover exclusive deals and packages at The Galt House Hotel. Book directly for the best rates on Louisville's premier waterfront hotel.",
}

// Mock offers data
const mockOffers = [
  {
    id: "1",
    name: "Kentucky Derby Package",
    slug: "kentucky-derby-package",
    description: "Experience the most exciting two minutes in sports with our exclusive Derby package. Includes premium accommodations, breakfast, and Derby Day shuttle service.",
    short_description: "The ultimate Derby experience with premium accommodations and exclusive perks.",
    discount_type: "package",
    discount_value: null,
    promo_code: "DERBY2025",
    valid_from: "2025-04-01",
    valid_until: "2025-05-10",
    terms_conditions: "Subject to availability. Minimum 2-night stay required.",
    featured_image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&h=800&fit=crop",
    is_featured: true,
  },
  {
    id: "2",
    name: "Romantic Getaway",
    slug: "romantic-getaway",
    description: "Escape to Louisville with your special someone. Package includes a luxurious suite, champagne, chocolate-covered strawberries, and breakfast in bed.",
    short_description: "A romantic escape with champagne, treats, and breakfast in bed.",
    discount_type: "percentage",
    discount_value: 20,
    promo_code: "ROMANCE20",
    valid_from: "2025-01-01",
    valid_until: "2025-12-31",
    terms_conditions: "Valid on suite bookings only. Cannot be combined with other offers.",
    featured_image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=1200&h=800&fit=crop",
    is_featured: true,
  },
  {
    id: "3",
    name: "Extended Stay Savings",
    slug: "extended-stay",
    description: "Planning a longer visit? Stay 4 nights or more and enjoy significant savings on your total stay.",
    short_description: "Save more when you stay longer - 25% off stays of 4+ nights.",
    discount_type: "percentage",
    discount_value: 25,
    promo_code: "STAY4SAVE",
    valid_from: "2025-01-01",
    valid_until: "2025-06-30",
    terms_conditions: "Minimum 4-night stay required. Blackout dates may apply.",
    featured_image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&h=800&fit=crop",
    is_featured: false,
  },
  {
    id: "4",
    name: "Bourbon Trail Experience",
    slug: "bourbon-trail",
    description: "Discover Kentucky's famous bourbon heritage with our curated experience. Includes distillery tour passes, bourbon tasting kit, and complimentary transportation.",
    short_description: "Explore Kentucky bourbon country with exclusive tours and tastings.",
    discount_type: "package",
    discount_value: null,
    promo_code: "BOURBON25",
    valid_from: "2025-01-01",
    valid_until: "2025-12-31",
    terms_conditions: "Must be 21+ years old. Tours subject to availability.",
    featured_image: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=1200&h=800&fit=crop",
    is_featured: true,
  },
  {
    id: "5",
    name: "Family Fun Package",
    slug: "family-fun",
    description: "Create lasting memories with our family-friendly package. Includes connecting rooms, kids eat free at select restaurants, and tickets to local attractions.",
    short_description: "Perfect for families with kids eat free and attraction tickets included.",
    discount_type: "package",
    discount_value: null,
    promo_code: "FAMILY25",
    valid_from: "2025-05-01",
    valid_until: "2025-08-31",
    terms_conditions: "Children 12 and under eat free. Maximum 2 children per adult.",
    featured_image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&h=800&fit=crop",
    is_featured: false,
  },
  {
    id: "6",
    name: "Advance Purchase Deal",
    slug: "advance-purchase",
    description: "Plan ahead and save! Book your stay 21 days or more in advance and enjoy exclusive savings.",
    short_description: "Book 21+ days ahead and save 15% on your stay.",
    discount_type: "percentage",
    discount_value: 15,
    promo_code: "EARLY15",
    valid_from: "2025-01-01",
    valid_until: "2025-12-31",
    terms_conditions: "Non-refundable. Full payment required at booking.",
    featured_image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=800&fit=crop",
    is_featured: false,
  },
]

export default async function OffersPage() {
  const supabase = await createClient()
  
  const { data: offers } = await supabase
    .from("special_offers")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true })

  const displayOffers = offers && offers.length > 0 ? offers : mockOffers
  const featuredOffers = displayOffers.filter((o: any) => o.is_featured)
  const otherOffers = displayOffers.filter((o: any) => !o.is_featured)

  return (
    <main className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-32 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-20 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Gift className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">Exclusive Offers</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-serif text-foreground mb-6 text-balance">
            Special <span className="text-primary">Deals & Packages</span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover exclusive offers and packages designed to make your stay at 
            The Galt House even more memorable.
          </p>
        </div>
      </section>

      {/* Featured Offers */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Featured"
            title="Top Offers"
            description="Our most popular packages and exclusive deals"
          />
          
          <div className="grid lg:grid-cols-2 gap-8 mt-12">
            {featuredOffers.map((offer: any, index: number) => (
              <div
                key={offer.id}
                className="group relative bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all duration-500"
              >
                <div className="aspect-[16/9] relative overflow-hidden">
                  <Image
                    src={offer.featured_image}
                    alt={offer.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                  
                  {/* Discount Badge */}
                  {offer.discount_value && (
                    <div className="absolute top-4 left-4 px-4 py-2 rounded-full bg-primary text-primary-foreground font-bold flex items-center gap-2">
                      <Percent className="w-4 h-4" />
                      <span>{offer.discount_value}% OFF</span>
                    </div>
                  )}
                  
                  {/* Featured Badge */}
                  <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-accent/90 text-accent-foreground text-sm font-medium flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    Featured
                  </div>
                </div>
                
                <div className="p-8">
                  <h3 className="text-2xl font-serif text-foreground mb-3">{offer.name}</h3>
                  <p className="text-muted-foreground mb-6">
                    {offer.description}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-muted-foreground">
                    {offer.promo_code && (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
                        <Tag className="w-4 h-4 text-primary" />
                        <span className="font-mono font-medium text-primary">{offer.promo_code}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Valid until {new Date(offer.valid_until).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/booking?offer=${offer.slug}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
                    >
                      Book This Offer
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                    
                    <Link
                      href={`/offers/${offer.slug}`}
                      className="px-6 py-3 border border-border rounded-full font-medium hover:bg-muted transition-colors"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All Offers */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="More Deals"
            title="All Special Offers"
            description="Browse our complete selection of packages and promotions"
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {otherOffers.map((offer: any) => (
              <div
                key={offer.id}
                className="group bg-card rounded-xl overflow-hidden border border-border/50 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
              >
                <div className="aspect-[16/10] relative overflow-hidden">
                  <Image
                    src={offer.featured_image}
                    alt={offer.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                  
                  {offer.discount_value && (
                    <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                      {offer.discount_value}% OFF
                    </div>
                  )}
                </div>
                
                <div className="p-6">
                  <h3 className="text-lg font-serif text-foreground mb-2">{offer.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {offer.short_description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    {offer.promo_code && (
                      <div className="flex items-center gap-1.5 text-xs text-primary">
                        <Tag className="w-3.5 h-3.5" />
                        <span className="font-mono font-medium">{offer.promo_code}</span>
                      </div>
                    )}
                    
                    <Link
                      href={`/booking?offer=${offer.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      Book Now
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Rate Guarantee */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative bg-gradient-to-br from-primary/10 via-card to-accent/10 rounded-3xl p-8 md:p-12 border border-primary/20 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            
            <div className="relative z-10 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 mb-6">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm text-primary font-medium">Best Rate Guarantee</span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-serif text-foreground mb-4">
                Book Direct & Save
              </h2>
              
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                When you book directly with The Galt House, you{"'"}re guaranteed the best available rate. 
                Plus, enjoy exclusive perks like flexible cancellation and complimentary upgrades when available.
              </p>
              
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
              >
                Book Direct Now
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
