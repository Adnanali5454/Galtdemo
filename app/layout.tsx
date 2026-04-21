import type { Metadata, Viewport } from "next"
import { Inter, Playfair_Display, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { getSiteSettings } from "@/lib/site-settings"
import { ThemeStyle } from "@/components/theme-style"
import Script from "next/script"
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
  const defaultTitle = s.seo_default_title || `${name} | ${tagline}`
  const description =
    s.seo_default_description ||
    s.property_description ||
    `Experience legendary hospitality at ${name}, ${tagline}. River views, world-class dining, and thoughtful service for an unforgettable stay.`

  const ogImage = s.seo_default_og_image || s.og_image_url || "/og-image.jpg"
  const faviconUrl = s.favicon_url
  const siteUrl = s.seo_site_url || undefined

  const noIndex = (s.seo_robots_directive || "").toLowerCase() === "noindex" || (s.seo_robots_directive || "").toLowerCase() === "dev"

  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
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
    verification: {
      google: s.seo_google_site_verification || undefined,
      other: s.seo_bing_site_verification
        ? { "msvalidate.01": s.seo_bing_site_verification }
        : undefined,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: name,
      title: defaultTitle,
      description,
      url: siteUrl,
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
      site: s.seo_twitter_handle || undefined,
      images: [ogImage],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const s = await getSiteSettings()
  const gaId = s.seo_google_analytics_id?.trim() || ""
  const gtmId = s.seo_google_tag_manager_id?.trim() || ""

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${geistMono.variable}`}>
      <head>
        <ThemeStyle />
        {gtmId ? (
          <Script id="gtm-head" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        ) : null}
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        ) : null}
      </head>
      <body className="antialiased" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
        {gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}
        {children}
        <Analytics />
      </body>
    </html>
  )
}
