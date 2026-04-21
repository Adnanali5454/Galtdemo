"use client"

import { motion } from "framer-motion"
import { Star, Quote } from "lucide-react"
import { cn } from "@/lib/utils"

interface TestimonialCardProps {
  content: string
  guestName: string
  guestTitle?: string
  guestLocation?: string
  rating?: number
  avatarUrl?: string
  className?: string
}

export function TestimonialCard({
  content,
  guestName,
  guestTitle,
  guestLocation,
  rating = 5,
  avatarUrl,
  className,
}: TestimonialCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      className={cn(
        "relative p-8 rounded-2xl",
        "bg-card/50 backdrop-blur-sm border border-border/50",
        "hover:border-primary/30 transition-colors duration-300",
        className
      )}
    >
      {/* Quote icon */}
      <Quote className="absolute top-6 right-6 h-8 w-8 text-primary/20" />
      
      {/* Rating */}
      {rating > 0 && (
        <div className="flex items-center gap-1 mb-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={cn(
                "h-4 w-4",
                i < rating ? "text-primary fill-primary" : "text-muted"
              )}
            />
          ))}
        </div>
      )}
      
      {/* Content */}
      <blockquote className="text-lg text-foreground/90 leading-relaxed mb-6">
        "{content}"
      </blockquote>
      
      {/* Author */}
      <div className="flex items-center gap-4">
        {avatarUrl ? (
          <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-primary/30">
            <img
              src={avatarUrl}
              alt={guestName}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/30">
            <span className="text-primary font-serif text-lg">
              {guestName.charAt(0)}
            </span>
          </div>
        )}
        
        <div>
          <p className="font-medium text-foreground">{guestName}</p>
          {(guestTitle || guestLocation) && (
            <p className="text-sm text-muted-foreground">
              {guestTitle}{guestTitle && guestLocation && " · "}{guestLocation}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  )
}
