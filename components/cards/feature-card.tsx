"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { stripHtml } from "@/lib/text"

interface FeatureCardProps {
  title: string
  description?: string
  image: string
  href: string
  badge?: string
  price?: string
  className?: string
  aspectRatio?: "portrait" | "square" | "landscape"
  size?: "sm" | "md" | "lg"
}

export function FeatureCard({
  title,
  description,
  image,
  href,
  badge,
  price,
  className,
  aspectRatio = "portrait",
  size = "md",
}: FeatureCardProps) {
  const aspectClasses = {
    portrait: "aspect-[3/4]",
    square: "aspect-square",
    landscape: "aspect-[4/3]",
  }

  const sizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl md:text-3xl",
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -5 }}
      className={cn("group relative", className)}
    >
      <Link href={href} className="block">
        <div className={cn(
          "relative overflow-hidden rounded-2xl",
          aspectClasses[aspectRatio]
        )}>
          {/* Image */}
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
          
          {/* Dark gradient overlay for text visibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
          
          {/* Hover effect */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Futuristic border effect */}
          <div className="absolute inset-0 rounded-2xl border border-gold/0 group-hover:border-gold/50 transition-colors duration-500" />
          
          {/* Corner accents */}
          <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-gold/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-gold/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Badge */}
          {badge && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gold text-navy text-xs font-medium shadow-lg">
              {badge}
            </div>
          )}
          
          {/* Content */}
          <div className="absolute inset-x-0 bottom-0 p-6">
            <div className="flex items-end justify-between">
              <div className="flex-1">
                {price && (
                  <p className="text-gold text-sm font-medium mb-1 drop-shadow-md">
                    From {price}
                  </p>
                )}
                <h3 
                  className={cn("font-serif font-medium text-white drop-shadow-lg", sizeClasses[size])}
                  style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}
                >
                  {title}
                </h3>
                {description && (
                  <p className="text-white/80 text-sm mt-2 line-clamp-2 drop-shadow-md">
                    {stripHtml(description)}
                  </p>
                )}
              </div>
              
              <div className="flex-shrink-0 ml-4">
                <div className="w-10 h-10 rounded-full bg-gold/20 backdrop-blur-sm border border-gold/50 flex items-center justify-center group-hover:bg-gold group-hover:border-gold transition-colors duration-300">
                  <ArrowRight className="w-4 h-4 text-white group-hover:text-navy transition-colors" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
