import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-playfair',
})

const geistMono = Geist_Mono({ 
  subsets: ['latin'],
  variable: '--font-mono',
})

export const metadata: Metadata = {
  title: {
    default: 'The Galt House | Legendary Louisville Waterfront Hotel',
    template: '%s | The Galt House'
  },
  description: 'Experience legendary hospitality at The Galt House, Louisville\'s only waterfront hotel. Featuring stunning river views, world-class dining, and AI-powered concierge service for an unforgettable stay.',
  keywords: ['Louisville hotel', 'waterfront hotel', 'Kentucky Derby hotel', 'luxury hotel Louisville', 'Galt House', 'event venue Louisville', 'wedding venue Louisville'],
  authors: [{ name: 'The Galt House Hotel' }],
  creator: 'The Galt House Hotel',
  publisher: 'The Galt House Hotel',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://galthouse.com',
    siteName: 'The Galt House Hotel',
    title: 'The Galt House | Legendary Louisville Waterfront Hotel',
    description: 'Experience legendary hospitality at The Galt House, Louisville\'s only waterfront hotel.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'The Galt House Hotel - Louisville\'s Waterfront Landmark',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Galt House | Legendary Louisville Waterfront Hotel',
    description: 'Experience legendary hospitality at The Galt House, Louisville\'s only waterfront hotel.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#C9A961' },
    { media: '(prefers-color-scheme: dark)', color: '#1A1F2E' },
  ],
  width: 'device-width',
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
      <body className="antialiased" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
