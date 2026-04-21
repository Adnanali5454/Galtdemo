"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface SectionHeaderProps {
  badge?: string
  title: string
  description?: string
  align?: "left" | "center" | "right"
  className?: string
}

export function SectionHeader({
  badge,
  title,
  description,
  align = "center",
  className,
}: SectionHeaderProps) {
  const alignClasses = {
    left: "text-left items-start",
    center: "text-center items-center",
    right: "text-right items-end",
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6 }}
      className={cn("flex flex-col gap-4 mb-12", alignClasses[align], className)}
    >
      {badge && (
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 w-fit">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span className="text-xs font-medium text-primary tracking-wider uppercase">
            {badge}
          </span>
        </div>
      )}
      
      <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-medium tracking-tight text-balance">
        {title}
      </h2>
      
      {description && (
        <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
          {description}
        </p>
      )}
    </motion.div>
  )
}
