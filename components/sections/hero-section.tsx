"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { ChevronDown, Play, Pause } from "lucide-react"
import { BookingWidget } from "@/components/booking/booking-widget"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface HeroSectionProps {
  title?: string
  subtitle?: string
  backgroundImage?: string
  backgroundVideo?: string
  showBooking?: boolean
  height?: "full" | "large" | "medium"
  overlay?: "dark" | "light" | "gradient"
  children?: React.ReactNode
  synxisBaseUrl?: string
  synxisChainId?: string
  synxisHotelId?: string
}

export function HeroSection({
  title = "Louisville's Legendary Waterfront Hotel",
  subtitle = "Experience unparalleled hospitality where Kentucky bourbon heritage meets contemporary luxury on the banks of the Ohio River.",
  backgroundImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80",
  backgroundVideo,
  showBooking = true,
  height = "full",
  overlay = "gradient",
  children,
  synxisBaseUrl,
  synxisChainId,
  synxisHotelId,
}: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [videoPlaying, setVideoPlaying] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })
  
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1])

  const heightClasses = {
    full: "min-h-screen",
    large: "min-h-[85vh]",
    medium: "min-h-[70vh]",
  }

  const toggleVideo = () => {
    if (videoRef.current) {
      if (videoPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setVideoPlaying(!videoPlaying)
    }
  }

  return (
    <section 
      ref={containerRef}
      className={cn("relative overflow-hidden", heightClasses[height])}
    >
      {/* Background with parallax */}
      <motion.div 
        className="absolute inset-0"
        style={{ y, scale }}
      >
        {backgroundVideo ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={backgroundVideo} type="video/mp4" />
          </video>
        ) : (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${backgroundImage})` }}
          />
        )}
        
        {/* Dark overlay for text visibility */}
        <div className="absolute inset-0 bg-black/50" />
        
        {/* Gradient overlay for extra depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
      </motion.div>

      {/* Content */}
      <motion.div 
        className="relative z-10 flex flex-col justify-center items-center px-4 py-20"
        style={{ opacity }}
      >
        <div className="max-w-5xl mx-auto text-center pt-20 md:pt-32">
          {/* Animated decorative element */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-8"
          >
            <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full border border-gold/50 bg-black/30 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
              <span className="text-sm font-medium text-gold tracking-wider uppercase">
                Est. 1835 - A Louisville Legend
              </span>
            </div>
          </motion.div>

          {/* Title - now white with text shadow */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-serif text-4xl md:text-6xl lg:text-7xl font-medium tracking-tight text-balance mb-6 text-white drop-shadow-lg"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}
          >
            {title.split(" ").map((word, i) => (
              <span key={i} className={word.toLowerCase() === "legendary" || word.toLowerCase() === "waterfront" ? "text-gold" : ""}>
                {word}{" "}
              </span>
            ))}
          </motion.h1>

          {/* Subtitle - now white with shadow */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto text-pretty mb-12 drop-shadow-md"
            style={{ textShadow: '0 1px 10px rgba(0,0,0,0.5)' }}
          >
            {subtitle}
          </motion.p>

          {/* Booking Widget or Children */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {showBooking ? (
              <BookingWidget
                className="max-w-4xl mx-auto"
                synxisBaseUrl={synxisBaseUrl}
                synxisChainId={synxisChainId}
                synxisHotelId={synxisHotelId}
              />
            ) : (
              children
            )}
          </motion.div>
        </div>

        {/* Video control */}
        {backgroundVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="absolute bottom-32 right-8"
          >
            <Button
              variant="outline"
              size="icon"
              onClick={toggleVideo}
              className="rounded-full bg-black/50 backdrop-blur-sm border-white/30 hover:bg-black/70 text-white"
            >
              {videoPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
          </motion.div>
        )}

        {/* Scroll indicator */}
        {height === "full" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, repeat: Infinity, repeatType: "reverse", duration: 1.5 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
          >
            <div className="flex flex-col items-center gap-2 text-white/80">
              <span className="text-xs uppercase tracking-widest">Explore</span>
              <ChevronDown className="h-5 w-5" />
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Decorative corner elements */}
      <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-gold/30 pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 border-r-2 border-t-2 border-gold/30 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 border-l-2 border-b-2 border-gold/30 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 border-gold/30 pointer-events-none" />
    </section>
  )
}
