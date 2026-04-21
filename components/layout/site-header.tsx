"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, ChevronDown, Search, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navigation = [
  { name: "Rooms", href: "/rooms" },
  { 
    name: "Dine & Drink", 
    href: "/dining",
    children: [
      { name: "All Restaurants", href: "/dining" },
      { name: "Walker's Exchange", href: "/dining/walkers-exchange" },
      { name: "Jockey Silks", href: "/dining/jockey-silks" },
      { name: "RIVUE Restaurant", href: "/dining/rivue" },
    ]
  },
  { 
    name: "Events", 
    href: "/meetings",
    children: [
      { name: "Meetings & Conferences", href: "/meetings" },
      { name: "Weddings", href: "/weddings" },
      { name: "Social Events", href: "/events" },
    ]
  },
  { name: "Experiences", href: "/experiences" },
  { name: "Amenities", href: "/amenities" },
  { name: "Offers", href: "/offers" },
  { name: "Gallery", href: "/gallery" },
]

interface SiteHeaderProps {
  onOpenAI?: () => void
}

export function SiteHeader({ onOpenAI }: SiteHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false)
    setOpenDropdown(null)
  }, [pathname])

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        isScrolled
          ? "bg-white/95 backdrop-blur-lg py-3 shadow-lg border-b border-border"
          : "bg-navy/90 backdrop-blur-sm py-5"
      )}
    >
      <div className="container mx-auto px-4">
        <nav className="flex items-center justify-between">
          {/* Logo */}
          <Link 
            href="/" 
            className="relative z-10 flex flex-col items-center group"
          >
            <span className={cn(
              "text-2xl md:text-3xl font-serif font-semibold tracking-wide transition-colors",
              isScrolled ? "text-navy" : "text-white"
            )}>
              THE GALT HOUSE
            </span>
            <span className={cn(
              "text-xs tracking-[0.3em] uppercase transition-colors",
              isScrolled ? "text-gold" : "text-gold"
            )}>
              Louisville
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => (
              <div
                key={item.name}
                className="relative"
                onMouseEnter={() => item.children && setOpenDropdown(item.name)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <Link
                  href={item.href}
                  className={cn(
                    "px-4 py-2 text-sm font-medium tracking-wide transition-all flex items-center gap-1 animated-underline",
                    isScrolled 
                      ? "text-navy hover:text-gold" 
                      : "text-white hover:text-gold",
                    pathname === item.href && "text-gold"
                  )}
                >
                  {item.name}
                  {item.children && (
                    <ChevronDown className={cn(
                      "w-3 h-3 transition-transform",
                      openDropdown === item.name && "rotate-180"
                    )} />
                  )}
                </Link>
                
                {/* Dropdown */}
                {item.children && (
                  <div className={cn(
                    "absolute top-full left-0 pt-2 transition-all duration-300",
                    openDropdown === item.name
                      ? "opacity-100 visible translate-y-0"
                      : "opacity-0 invisible -translate-y-2"
                  )}>
                    <div className="bg-white rounded-lg p-2 min-w-[200px] shadow-xl border border-border">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block px-4 py-2 text-sm text-navy hover:text-gold hover:bg-cream rounded-md transition-colors"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* AI Search Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onOpenAI}
              className={cn(
                "relative rounded-full transition-all",
                isScrolled
                  ? "text-navy hover:text-gold hover:bg-cream"
                  : "text-white hover:text-gold hover:bg-white/10"
              )}
            >
              <div className="relative">
                <Search className="w-5 h-5" />
                <Sparkles className="w-3 h-3 absolute -top-1 -right-1 text-gold animate-pulse" />
              </div>
              <span className="sr-only">AI Concierge</span>
            </Button>

            {/* Book Now Button */}
            <Button
              asChild
              className={cn(
                "hidden sm:flex rounded-full px-6 font-medium tracking-wide transition-all",
                isScrolled
                  ? "bg-gold text-navy hover:bg-gold-dark"
                  : "bg-gold text-navy hover:bg-gold-light glow-gold-sm"
              )}
            >
              <Link href="/booking">Book Now</Link>
            </Button>

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "lg:hidden rounded-full",
                isScrolled
                  ? "text-navy hover:bg-cream"
                  : "text-white hover:bg-white/10"
              )}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
              <span className="sr-only">Toggle menu</span>
            </Button>
          </div>
        </nav>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          "lg:hidden absolute top-full left-0 right-0 bg-white shadow-xl transition-all duration-300 overflow-hidden border-t border-border",
          isMobileMenuOpen
            ? "max-h-screen opacity-100"
            : "max-h-0 opacity-0"
        )}
      >
        <div className="container mx-auto px-4 py-6 space-y-2">
          {navigation.map((item) => (
            <div key={item.name}>
              <Link
                href={item.href}
                className={cn(
                  "block px-4 py-3 text-lg font-medium rounded-lg transition-colors",
                  pathname === item.href
                    ? "text-gold bg-cream"
                    : "text-navy hover:bg-cream hover:text-gold"
                )}
              >
                {item.name}
              </Link>
              {item.children && (
                <div className="pl-4 mt-1 space-y-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      className="block px-4 py-2 text-sm text-gray-600 hover:text-gold transition-colors"
                    >
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          <div className="pt-4">
            <Button asChild className="w-full rounded-full bg-gold text-navy hover:bg-gold-dark">
              <Link href="/booking">Book Your Stay</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
