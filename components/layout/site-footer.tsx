import Link from "next/link"
import { MapPin, Phone, Mail, Facebook, Instagram, Twitter, Youtube } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { type SiteSettings, telHref } from "@/lib/site-settings"
import type { SiteNav } from "@/lib/nav"

type DiningLink = { slug: string; name: string }

interface SiteFooterProps {
  settings: SiteSettings
  diningNav: DiningLink[]
  siteNav: SiteNav
}

export function SiteFooter({ settings, diningNav, siteNav }: SiteFooterProps) {
  const brand = settings.hotel_name || "The Galt House"
  const tagline = settings.tagline || "Louisville's Waterfront Hotel"
  const addr1 = settings.address_line1 || ""
  const addrCityZip = [
    settings.address_city,
    settings.address_state && settings.address_zip
      ? `${settings.address_state} ${settings.address_zip}`
      : settings.address_state || settings.address_zip,
  ]
    .filter(Boolean)
    .join(", ")
  const mapUrl =
    settings.map_url ||
    `https://maps.google.com/?q=${encodeURIComponent(
      [addr1, settings.address_city, settings.address_state, settings.address_zip]
        .filter(Boolean)
        .join(", "),
    )}`

  const socialLinks = [
    { name: "Facebook", icon: Facebook, href: settings.social_facebook },
    { name: "Instagram", icon: Instagram, href: settings.social_instagram },
    { name: "Twitter", icon: Twitter, href: settings.social_twitter },
    { name: "YouTube", icon: Youtube, href: settings.social_youtube },
  ].filter((s): s is { name: string; icon: typeof Facebook; href: string } => Boolean(s.href))

  // Each footer column is admin-editable via nav_items. Fall back to
  // a defensible default list if the DB has no rows for that menu yet.
  function colOrDefault(
    rows: SiteNav[keyof SiteNav] | undefined,
    fallback: { name: string; href: string; newTab?: boolean }[],
  ) {
    if (rows && rows.length)
      return rows.map((r) => ({ name: r.label, href: r.href, newTab: r.open_in_new_tab }))
    return fallback
  }

  const footerLinks = {
    stay: colOrDefault(siteNav.footer_stay, [
      { name: "Rooms & Suites", href: "/rooms" },
      { name: "Special Offers", href: "/offers" },
      { name: "Book Your Stay", href: "/booking" },
      { name: "Stay Packages", href: "/stay" },
    ]),
    dine: colOrDefault(siteNav.footer_dine, [
      { name: "All Restaurants", href: "/dining" },
      ...diningNav.slice(0, 3).map((d) => ({ name: d.name, href: `/dining/${d.slug}` })),
    ]),
    events: colOrDefault(siteNav.footer_events, [
      { name: "Meetings", href: "/meetings" },
      { name: "Weddings", href: "/weddings" },
      { name: "Social Events", href: "/events" },
      { name: "Request Proposal", href: "/meetings-rfp" },
    ]),
    about: colOrDefault(siteNav.footer_about, [
      { name: "Our Story", href: "/our-hotel" },
      { name: "Photo Gallery", href: "/gallery" },
      { name: "Careers", href: "/careers" },
      { name: "Contact Us", href: "/contact" },
    ]),
  }

  return (
    <footer className="bg-secondary text-secondary-foreground">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-serif font-semibold text-gold">Stay Connected</h3>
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
              <span className="text-2xl font-serif font-semibold text-gold uppercase">
                {brand}
              </span>
              <span className="block text-xs tracking-[0.3em] text-white/60 uppercase mt-1">
                {tagline}
              </span>
            </Link>

            <div className="mt-6 space-y-3 text-sm text-white/70">
              {(addr1 || addrCityZip) && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 hover:text-gold transition-colors"
                >
                  <MapPin className="w-5 h-5 mt-0.5 text-gold shrink-0" />
                  <span>
                    {addr1}
                    {addr1 && addrCityZip ? <br /> : null}
                    {addrCityZip}
                  </span>
                </a>
              )}
              {settings.phone && (
                <a
                  href={telHref(settings.phone)}
                  className="flex items-center gap-3 hover:text-gold transition-colors"
                >
                  <Phone className="w-5 h-5 text-gold shrink-0" />
                  <span>{settings.phone}</span>
                </a>
              )}
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-3 hover:text-gold transition-colors"
                >
                  <Mail className="w-5 h-5 text-gold shrink-0" />
                  <span>{settings.email}</span>
                </a>
              )}
            </div>

            {socialLinks.length > 0 && (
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
            )}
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
              &copy; {new Date().getFullYear()} {brand}. All rights reserved.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/privacy-policy" className="hover:text-gold transition-colors">
                Privacy Policy
              </Link>
              <Link href="/ada-statement" className="hover:text-gold transition-colors">
                Accessibility
              </Link>
              <Link href="/policies" className="hover:text-gold transition-colors">
                Policies
              </Link>
              <Link href="/media-room" className="hover:text-gold transition-colors">
                Media Room
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
