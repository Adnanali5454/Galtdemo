"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"
import { isVideoUrl, isEmbedVideoUrl, embedUrlFor } from "@/lib/media"
import { type LightboxRow, matchesPath } from "./types"

const STORAGE_PREFIX = "gh_lightbox_dismissed_"

// Picks the highest-priority published lightbox whose triggers fire for the
// current path + user behavior, and renders it. Uses localStorage to remember
// dismissals when show_once is enabled.
export function LightboxRenderer({ lightboxes }: { lightboxes: LightboxRow[] }) {
  const pathname = usePathname() || "/"
  const [active, setActive] = useState<LightboxRow | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    // Filter: published + path matches + not already dismissed
    const eligible = lightboxes
      .filter((lb) => lb.is_published)
      .filter((lb) => matchesPath(lb, pathname))
      .filter((lb) => {
        if (!lb.show_once) return true
        return !window.localStorage.getItem(STORAGE_PREFIX + lb.id)
      })

    if (eligible.length === 0) {
      setActive(null)
      setVisible(false)
      return
    }

    // Highest priority = lowest display_order first
    const chosen = eligible[0]
    setActive(chosen)

    const cleanups: Array<() => void> = []
    let armed = true

    function show() {
      if (!armed) return
      armed = false
      setVisible(true)
    }

    if (chosen.trigger_type === "page_load") {
      const delayMs = Math.max(0, (chosen.trigger_value ?? 5) * 1000)
      const t = window.setTimeout(show, delayMs)
      cleanups.push(() => window.clearTimeout(t))
    } else if (chosen.trigger_type === "exit_intent") {
      const onLeave = (e: MouseEvent) => {
        if (e.clientY <= 0) show()
      }
      window.addEventListener("mouseleave", onLeave)
      cleanups.push(() => window.removeEventListener("mouseleave", onLeave))
    } else if (chosen.trigger_type === "scroll_percent") {
      const threshold = Math.min(100, Math.max(0, chosen.trigger_value ?? 50))
      const onScroll = () => {
        const doc = document.documentElement
        const scrolled =
          ((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100
        if (scrolled >= threshold) show()
      }
      window.addEventListener("scroll", onScroll, { passive: true })
      cleanups.push(() => window.removeEventListener("scroll", onScroll))
    }

    return () => {
      cleanups.forEach((fn) => fn())
    }
  }, [lightboxes, pathname])

  function dismiss() {
    if (active?.show_once) {
      window.localStorage.setItem(STORAGE_PREFIX + active.id, "1")
    }
    setVisible(false)
  }

  if (!active || !visible) return null
  return <LightboxShell lightbox={active} onClose={dismiss} />
}

function LightboxShell({
  lightbox,
  onClose,
}: {
  lightbox: LightboxRow
  onClose: () => void
}) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onEsc)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onEsc)
    }
  }, [onClose])

  const bg = lightbox.background_color || undefined
  const color = lightbox.text_color || undefined

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl"
        style={{ backgroundColor: bg, color }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
        {lightbox.template === "split" ? (
          <SplitTemplate lb={lightbox} />
        ) : lightbox.template === "video" ? (
          <VideoTemplate lb={lightbox} />
        ) : lightbox.template === "newsletter" ? (
          <NewsletterTemplate lb={lightbox} />
        ) : (
          <ClassicTemplate lb={lightbox} />
        )}
      </div>
    </div>
  )
}

function CtaRow({ lb }: { lb: LightboxRow }) {
  if (!lb.cta_text && !lb.secondary_cta_text) return null
  return (
    <div className="flex flex-wrap items-center gap-3 mt-6">
      {lb.cta_text && lb.cta_url ? (
        <a
          href={lb.cta_url}
          className="inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition-colors"
        >
          {lb.cta_text}
        </a>
      ) : null}
      {lb.secondary_cta_text && lb.secondary_cta_url ? (
        <a
          href={lb.secondary_cta_url}
          className="inline-flex items-center px-6 py-3 rounded-full border border-current/20 hover:bg-black/5 font-medium transition-colors"
        >
          {lb.secondary_cta_text}
        </a>
      ) : null}
    </div>
  )
}

function ClassicTemplate({ lb }: { lb: LightboxRow }) {
  return (
    <div className="p-8 md:p-12 max-w-xl mx-auto text-center">
      {lb.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={lb.image_url}
          alt=""
          className="h-32 w-auto mx-auto mb-6 rounded-lg object-cover"
        />
      ) : null}
      {lb.heading ? (
        <h2 className="font-serif text-2xl md:text-3xl font-medium mb-3">
          {lb.heading}
        </h2>
      ) : null}
      {lb.body ? (
        <div
          className="text-sm md:text-base opacity-80 [&_p]:mb-2 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: lb.body }}
        />
      ) : null}
      <CtaRow lb={lb} />
    </div>
  )
}

function SplitTemplate({ lb }: { lb: LightboxRow }) {
  return (
    <div className="grid md:grid-cols-2">
      <div className="bg-muted min-h-64 md:min-h-96">
        {lb.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={lb.image_url}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : null}
      </div>
      <div className="p-8 md:p-10 flex flex-col justify-center">
        {lb.heading ? (
          <h2 className="font-serif text-2xl md:text-3xl font-medium mb-3">
            {lb.heading}
          </h2>
        ) : null}
        {lb.body ? (
          <div
            className="text-sm md:text-base opacity-80 [&_p]:mb-2 [&_a]:underline"
            dangerouslySetInnerHTML={{ __html: lb.body }}
          />
        ) : null}
        <CtaRow lb={lb} />
      </div>
    </div>
  )
}

function VideoTemplate({ lb }: { lb: LightboxRow }) {
  const src = lb.video_url || ""
  const embed = isEmbedVideoUrl(src) ? embedUrlFor(src) : null
  return (
    <div>
      <div className="aspect-video bg-black">
        {embed ? (
          <iframe
            src={embed}
            className="w-full h-full"
            allow="autoplay; encrypted-media"
            allowFullScreen
            title={lb.heading || "Video"}
          />
        ) : isVideoUrl(src) ? (
          <video src={src} className="w-full h-full object-cover" controls autoPlay />
        ) : lb.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={lb.image_url} alt="" className="w-full h-full object-cover" />
        ) : null}
      </div>
      <div className="p-6 md:p-8 text-center">
        {lb.heading ? (
          <h2 className="font-serif text-xl md:text-2xl font-medium mb-2">
            {lb.heading}
          </h2>
        ) : null}
        {lb.body ? (
          <div
            className="text-sm opacity-80 [&_p]:mb-2"
            dangerouslySetInnerHTML={{ __html: lb.body }}
          />
        ) : null}
        <CtaRow lb={lb} />
      </div>
    </div>
  )
}

function NewsletterTemplate({ lb }: { lb: LightboxRow }) {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)
  return (
    <div className="p-8 md:p-12 max-w-lg mx-auto text-center">
      {lb.heading ? (
        <h2 className="font-serif text-2xl md:text-3xl font-medium mb-3">
          {lb.heading}
        </h2>
      ) : null}
      {lb.body ? (
        <div
          className="text-sm md:text-base opacity-80 mb-5 [&_p]:mb-2"
          dangerouslySetInnerHTML={{ __html: lb.body }}
        />
      ) : null}
      {submitted ? (
        <p className="text-sm text-primary font-medium">Thanks — we&apos;ll be in touch.</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSubmitted(true)
            // Placeholder — real submissions hook up when form inbox ships
            if (lb.cta_url) {
              window.setTimeout(() => {
                window.location.href = lb.cta_url!
              }, 600)
            }
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="flex-1 px-4 py-3 rounded-full border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90"
          >
            {lb.cta_text || "Subscribe"}
          </button>
        </form>
      )}
    </div>
  )
}
