import { HeroSection } from "@/components/sections/hero-section"
import { SectionHeader } from "@/components/sections/section-header"
import { TestimonialCard } from "@/components/cards/testimonial-card"
import { 
  Heart, 
  Users, 
  Utensils, 
  Music,
  Camera,
  ChevronRight,
  Phone,
  Mail,
  Sparkles,
  MapPin,
  Star
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Weddings | The Galt House Hotel",
  description: "Say 'I do' with stunning Ohio River views. Louisville's premier waterfront wedding venue offers elegant ballrooms, expert planning, and unforgettable celebrations.",
}

const weddingVenues = [
  {
    name: "Grand Ballroom",
    description: "Our most majestic venue for grand celebrations, featuring soaring ceilings, elegant chandeliers, and space for up to 600 guests.",
    image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80",
    capacity: "Up to 600 guests",
    features: ["Crystal Chandeliers", "Built-in Dance Floor", "Bridal Suite Access"],
  },
  {
    name: "Waterfront Pavilion",
    description: "Glass-enclosed space with panoramic Ohio River views, perfect for romantic ceremonies and receptions.",
    image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80",
    capacity: "Up to 300 guests",
    features: ["River Views", "Natural Light", "Outdoor Terrace"],
  },
  {
    name: "Rooftop Garden",
    description: "An intimate outdoor setting with stunning city skyline views for ceremonies and cocktail receptions.",
    image: "https://images.unsplash.com/photo-1470290449668-02dd93d9420a?w=800&q=80",
    capacity: "Up to 150 guests",
    features: ["Skyline Views", "Garden Setting", "Sunset Ceremonies"],
  },
]

const weddingServices = [
  { icon: <Heart className="h-6 w-6" />, title: "Dedicated Planner", description: "Personal wedding coordinator from start to finish" },
  { icon: <Utensils className="h-6 w-6" />, title: "Custom Catering", description: "Tailored menus from our award-winning chefs" },
  { icon: <Music className="h-6 w-6" />, title: "Entertainment", description: "Preferred vendor recommendations and coordination" },
  { icon: <Camera className="h-6 w-6" />, title: "Photo Ready", description: "Stunning backdrops throughout the property" },
]

const testimonials = [
  {
    content: "Our wedding at The Galt House was absolutely magical. The river views during our ceremony took everyone's breath away, and the staff made sure every detail was perfect.",
    guestName: "Sarah & Michael",
    guestLocation: "Louisville, KY",
    rating: 5,
  },
  {
    content: "The wedding team at Galt House went above and beyond. They turned our vision into reality and handled everything with such grace and professionalism.",
    guestName: "Jennifer & David",
    guestLocation: "Cincinnati, OH",
    rating: 5,
  },
  {
    content: "From the tasting to the big day, everything was seamless. Our guests are still talking about how beautiful everything was.",
    guestName: "Emily & James",
    guestLocation: "Lexington, KY",
    rating: 5,
  },
]

const packages = [
  {
    name: "Intimate Celebration",
    guests: "Up to 75 guests",
    price: "Starting at $8,500",
    features: [
      "4-hour venue rental",
      "Ceremony & reception setup",
      "Champagne toast",
      "3-course plated dinner",
      "Wedding cake",
      "Dedicated coordinator",
    ],
  },
  {
    name: "Classic Romance",
    guests: "75-150 guests",
    price: "Starting at $15,000",
    features: [
      "5-hour venue rental",
      "Ceremony & reception setup",
      "Cocktail hour with passed hors d'oeuvres",
      "4-course plated dinner",
      "Premium bar package",
      "Wedding cake & dessert station",
      "Bridal suite access",
      "Dedicated coordinator",
    ],
    featured: true,
  },
  {
    name: "Grand Affair",
    guests: "150-300+ guests",
    price: "Starting at $25,000",
    features: [
      "6-hour venue rental",
      "Full ceremony & reception setup",
      "Cocktail hour with stations",
      "5-course plated dinner",
      "Premium open bar",
      "Custom cake & dessert display",
      "Bridal suite & groom's room",
      "Overnight accommodations",
      "Dedicated coordinator team",
    ],
  },
]

export default function WeddingsPage() {
  return (
    <main>
      {/* Hero */}
      <HeroSection
        title="Your Dream Wedding Awaits"
        subtitle="Say 'I do' with stunning Ohio River views at Louisville's most romantic waterfront venue."
        backgroundImage="https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=80"
        showBooking={false}
        height="large"
        overlay="gradient"
      >
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="#venues"
            className="px-8 py-4 rounded-full bg-gold text-navy hover:bg-gold-light transition-colors font-medium shadow-lg"
          >
            View Venues
          </Link>
          <Link
            href="#inquiry"
            className="px-8 py-4 rounded-full border-2 border-white/50 text-white hover:bg-white/10 transition-colors font-medium backdrop-blur-sm"
          >
            Schedule a Tour
          </Link>
        </div>
      </HeroSection>

      {/* Why Choose Us */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Why Galt House"
            title="Where Forever Begins"
            description="For nearly 200 years, couples have chosen The Galt House for their most cherished celebrations."
          />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {weddingServices.map((service, i) => (
              <div key={i} className="group p-6 rounded-2xl bg-card/50 border border-border/50 text-center hover:border-primary/30 transition-colors">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {service.icon}
                </div>
                <h3 className="font-medium mb-2">{service.title}</h3>
                <p className="text-sm text-muted-foreground">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wedding Venues */}
      <section id="venues" className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Our Venues"
            title="Picture-Perfect Settings"
            description="From grand ballrooms to intimate garden settings, find the perfect backdrop for your love story."
          />
          
          <div className="grid md:grid-cols-3 gap-8">
            {weddingVenues.map((venue, i) => (
              <div key={i} className="group bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all hover:shadow-xl">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={venue.image}
                    alt={venue.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <Users className="h-4 w-4" />
                      {venue.capacity}
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="font-serif text-xl font-medium mb-2">{venue.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{venue.description}</p>
                  
                  <div className="flex flex-wrap gap-2">
                    {venue.features.map((feature, j) => (
                      <span key={j} className="px-2 py-1 rounded-full bg-muted text-xs">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Inspiration"
            title="Love Stories at Galt House"
            description="Browse real weddings celebrated at our waterfront venue."
          />
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80",
              "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&q=80",
              "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&q=80",
              "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=600&q=80",
              "https://images.unsplash.com/photo-1460978812857-470ed1c77af0?w=600&q=80",
              "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
              "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=600&q=80",
              "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&q=80",
            ].map((src, i) => (
              <div key={i} className={`relative overflow-hidden rounded-xl ${i === 0 || i === 3 ? "row-span-2" : ""}`}>
                <div className={`${i === 0 || i === 3 ? "aspect-[3/4]" : "aspect-square"}`}>
                  <Image
                    src={src}
                    alt={`Wedding photo ${i + 1}`}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Link
              href="/gallery?category=weddings"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-colors font-medium"
            >
              View Full Gallery
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="py-24 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Packages"
            title="Wedding Collections"
            description="Choose a package that fits your vision, or work with our team to create something entirely custom."
          />
          
          <div className="grid md:grid-cols-3 gap-8">
            {packages.map((pkg, i) => (
              <div 
                key={i} 
                className={`relative p-8 rounded-2xl bg-card border ${pkg.featured ? "border-primary shadow-xl shadow-primary/10" : "border-border/50"}`}
              >
                {pkg.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                    Most Popular
                  </div>
                )}
                
                <h3 className="font-serif text-2xl font-medium mb-2">{pkg.name}</h3>
                <p className="text-primary mb-1">{pkg.guests}</p>
                <p className="text-2xl font-medium mb-6">{pkg.price}</p>
                
                <ul className="space-y-3 mb-8">
                  {pkg.features.map((feature, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm">
                      <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <Link
                  href="#inquiry"
                  className={`block text-center px-6 py-3 rounded-full font-medium transition-colors ${
                    pkg.featured 
                      ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                      : "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  }`}
                >
                  Get Quote
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            badge="Love Stories"
            title="What Couples Say"
            description="Hear from the couples who celebrated their special day with us."
          />
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, i) => (
              <TestimonialCard key={i} {...testimonial} />
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="inquiry" className="py-24 px-4 bg-primary/5">
        <div className="max-w-3xl mx-auto">
          <SectionHeader
            badge="Start Planning"
            title="Request Wedding Information"
            description="Fill out the form below and our wedding team will reach out within 24 hours."
          />
          
          <div className="p-8 rounded-2xl bg-card border border-border/50">
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Name *</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Partner's Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    placeholder="Partner's name"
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
                  <label className="block text-sm font-medium mb-2">Preferred Date</label>
                  <input
                    type="date"
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Guest Count</label>
                  <select className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors">
                    <option>Under 50</option>
                    <option>50-100</option>
                    <option>100-200</option>
                    <option>200-300</option>
                    <option>300+</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Tell Us About Your Vision</label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
                  placeholder="Share details about your dream wedding..."
                />
              </div>
              
              <button
                type="submit"
                className="w-full px-6 py-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Heart className="h-5 w-5" />
                Send Inquiry
              </button>
            </form>
            
            <div className="mt-8 pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground text-center mb-4">Or schedule a tour:</p>
              <div className="flex flex-wrap justify-center gap-6">
                <a href="tel:+15025895200" className="flex items-center gap-2 text-primary hover:underline">
                  <Phone className="h-4 w-4" />
                  (502) 589-5200
                </a>
                <a href="mailto:weddings@galthouse.com" className="flex items-center gap-2 text-primary hover:underline">
                  <Mail className="h-4 w-4" />
                  weddings@galthouse.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
