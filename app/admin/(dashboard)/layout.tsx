"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  BedDouble,
  UtensilsCrossed,
  Calendar,
  Heart,
  Tag,
  Image as ImageIcon,
  Star,
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  Sparkles,
  MapPin,
  Users,
  FileText,
  HelpCircle,
  ExternalLink,
  ListOrdered,
  PanelTop,
  BookOpen,
  Inbox,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type NavItem = { name: string; href: string; icon: React.ComponentType<{ className?: string }> }
type NavGroup = { label: string; items: NavItem[] }

// Grouped admin navigation. Each group collapses related content types
// under a heading so the sidebar isn't a flat list of 13 items.
const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ name: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Site content",
    items: [
      { name: "Pages", href: "/admin/pages", icon: FileText },
      { name: "FAQs", href: "/admin/faqs", icon: HelpCircle },
      { name: "Testimonials", href: "/admin/testimonials", icon: Star },
      { name: "Gallery", href: "/admin/gallery", icon: ImageIcon },
    ],
  },
  {
    label: "Stay",
    items: [{ name: "Rooms", href: "/admin/rooms", icon: BedDouble }],
  },
  {
    label: "Dine & Experience",
    items: [
      { name: "Dining", href: "/admin/dining", icon: UtensilsCrossed },
      { name: "Amenities", href: "/admin/amenities", icon: MapPin },
      { name: "Experiences", href: "/admin/experiences", icon: Sparkles },
    ],
  },
  {
    label: "Events",
    items: [
      { name: "Meeting spaces", href: "/admin/meetings", icon: Calendar },
      { name: "Wedding packages", href: "/admin/weddings", icon: Heart },
    ],
  },
  {
    label: "Operations",
    items: [
      { name: "Reservations", href: "/admin/reservations", icon: BookOpen },
      { name: "Inbox", href: "/admin/inbox", icon: Inbox },
    ],
  },
  {
    label: "Marketing",
    items: [
      { name: "Special offers", href: "/admin/offers", icon: Tag },
      { name: "Lightboxes", href: "/admin/lightboxes", icon: PanelTop },
    ],
  },
  {
    label: "Configure",
    items: [
      { name: "Navigation", href: "/admin/navigation", icon: ListOrdered },
      { name: "Site settings", href: "/admin/settings", icon: Settings },
    ],
  },
]

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [user, setUser] = useState<{ email?: string } | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/admin/login")
    router.refresh()
  }

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin"
    return pathname === href || pathname?.startsWith(href + "/")
  }

  return (
    <div className="min-h-screen bg-background">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Building2 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h1 className="font-serif text-base text-foreground">Galt House</h1>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Admin
                </p>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = isActive(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <item.icon className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-3 border-t border-border">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground rounded-md hover:bg-muted transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View public site
            </Link>
            <div className="flex items-center gap-2 px-3 py-2 mt-1 rounded-md bg-muted/50">
              <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Users className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">
                  {user?.email || "Admin"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3 ml-auto">
              <Link href="/" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-2">
                  <ExternalLink className="h-3.5 w-3.5" />
                  View site
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
