import Link from "next/link"
import { MapPin, Phone, Mail, Facebook, Instagram, Twitter, Youtube } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const footerLinks = {
  stay: [
    { name: "Rooms & Suites", href: "/rooms" },
    { name: "Special Offers", href: "/offers" },
    { name: "Book Your Stay", href: "/booking" },
    { name: "Group Bookings", href: "/groups" },
  ],
  dine: [
    { name: "All Restaurants", href: "/dining" },
    { name: "Walker's Exchange", href: "/dining/walkers-exchange" },
    { name: "Jockey Silks", href: "/dining/jockey-silks" },
    { name: "RIVUE Restaurant", href: "/dining/rivue" },
  ],
  events: [
    { name: "Meetings", href: "/meetings" },
    { name: "Weddings", href: "/weddings" },
    { name: "Social Events", href: "/events" },
    { name: "Request Proposal", href: "/rfp" },
  ],
  about: [
    { name: "Our Story", href: "/about" },
    { name: "Photo Gallery", href: "/gallery" },
    { name: "Careers", href: "/careers" },
    { name: "Contact Us", href: "/contact" },
  ],
}

const socialLinks = [
  { name: "Facebook", icon: Facebook, href: "https://facebook.com/galthouse" },
  { name: "Instagram", icon: Instagram, href: "https://instagram.com/galthouse" },
  { name: "Twitter", icon: Twitter, href: "https://twitter.com/galthouse" },
  { name: "YouTube", icon: Youtube, href: "https://youtube.com/galthouse" },
]

export function SiteFooter() {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-serif font-semibold text-gold">
                Stay Connected
              </h3>
              <p className="text-white/70 mt-1">
                Subscribe for exclusive offers and Louisville insights
              </p>
            </div>
            <form className="flex gap-3 w-full md:w-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-gold rounded-full px-5 min-w-[280px]"
              />
              <Button className="bg-gold text-navy hover:bg-gold-light rounded-full px-6 font-medium">
                Subscribe
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <Link href="/" className="inline-block">
              <span className="text-2xl font-serif font-semibold text-gold">
                THE GALT HOUSE
              </span>
              <span className="block text-xs tracking-[0.3em] text-white/60 uppercase mt-1">
                Louisville&apos;s Waterfront Hotel
              </span>
            </Link>
            
            <div className="mt-6 space-y-3 text-sm text-white/70">
              <a 
                href="https://maps.google.com/?q=140+N+4th+St,+Louisville,+KY+40202"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 hover:text-gold transition-colors"
              >
                <MapPin className="w-5 h-5 mt-0.5 text-gold shrink-0" />
                <span>140 N 4th Street<br />Louisville, KY 40202</span>
              </a>
              <a 
                href="tel:+15025894441"
                className="flex items-center gap-3 hover:text-gold transition-colors"
              >
                <Phone className="w-5 h-5 text-gold shrink-0" />
                <span>(502) 589-4441</span>
              </a>
              <a 
                href="mailto:info@galthouse.com"
                className="flex items-center gap-3 hover:text-gold transition-colors"
              >
                <Mail className="w-5 h-5 text-gold shrink-0" />
                <span>info@galthouse.com</span>
              </a>
            </div>

            {/* Social Links */}
            <div className="flex gap-3 mt-6">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/70 hover:bg-gold hover:text-navy transition-all"
                  aria-label={social.name}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          <div>
            <h4 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4">
              Stay
            </h4>
            <ul className="space-y-2">
              {footerLinks.stay.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    className="text-sm text-white/70 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4">
              Dine
            </h4>
            <ul className="space-y-2">
              {footerLinks.dine.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    className="text-sm text-white/70 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4">
              Events
            </h4>
            <ul className="space-y-2">
              {footerLinks.events.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    className="text-sm text-white/70 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gold uppercase tracking-wider mb-4">
              About
            </h4>
            <ul className="space-y-2">
              {footerLinks.about.map((link) => (
                <li key={link.href}>
                  <Link 
                    href={link.href}
                    className="text-sm text-white/70 hover:text-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/50">
            <p>
              &copy; {new Date().getFullYear()} The Galt House Hotel. All rights reserved.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/privacy" className="hover:text-gold transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-gold transition-colors">
                Terms of Service
              </Link>
              <Link href="/accessibility" className="hover:text-gold transition-colors">
                Accessibility
              </Link>
              <Link href="/sitemap" className="hover:text-gold transition-colors">
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
