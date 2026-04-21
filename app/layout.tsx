import type { Metadata, Viewport } from "next"
import { Inter, Playfair_Display, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { getSiteSettings } from "@/lib/site-settings"
import { ThemeStyle } from "@/components/theme-style"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  const name = s.hotel_name || "The Galt House"
  const tagline = s.tagline || "Legendary Louisville Waterfront Hotel"
  const defaultTitle = `${name} | ${tagline}`
  const description =
    s.property_description ||
    `Experience legendary hospitality at ${name}, ${tagline}. River views, world-class dining, and thoughtful service for an unforgettable stay.`

  const ogImage = s.og_image_url || "/og-image.jpg"
  const faviconUrl = s.favicon_url

  return {
    title: {
      default: defaultTitle,
      template: `%s | ${name}`,
    },
    description,
    keywords: [
      `${s.address_city || "Louisville"} hotel`,
      "waterfront hotel",
      "Kentucky Derby hotel",
      name,
      "event venue",
      "wedding venue",
    ],
    authors: [{ name }],
    creator: name,
    publisher: name,
    icons: faviconUrl ? { icon: faviconUrl } : undefined,
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: name,
      title: defaultTitle,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${name} - ${tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#C9A961" },
    { media: "(prefers-color-scheme: dark)", color: "#1A1F2E" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${geistMono.variable}`}>
      <head>
        <ThemeStyle />
      </head>
      <body className="antialiased" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
