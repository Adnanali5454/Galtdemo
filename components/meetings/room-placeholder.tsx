import { Building2 } from "lucide-react"

// Rendered when a meeting_space has no featured_image or gallery.
// Produces a tasteful branded card with the room name + dimensions,
// colored by a deterministic hash of the slug so each room looks distinct.
export function RoomPlaceholder({
  name,
  dimensionsLabel,
  squareFeet,
}: {
  name: string
  dimensionsLabel?: string | null
  squareFeet?: number | null
}) {
  // Deterministic gradient angle + hue from the name so each room looks unique
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0
  const hue = Math.abs(hash) % 360
  const angle = (Math.abs(hash) % 9) * 22.5 + 15
  const bg = `linear-gradient(${angle}deg, hsl(${hue} 40% 20% / 0.85), hsl(${(hue + 40) % 360} 55% 35% / 0.75)), var(--navy, #1A1F2E)`

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center text-center p-6 text-white"
      style={{ background: bg }}
    >
      {/* subtle floor-plan-inspired grid lines */}
      <svg
        aria-hidden
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      <Building2 className="h-10 w-10 text-white/70 mb-3" />
      <div className="font-serif text-xl md:text-2xl leading-tight max-w-full">
        {name}
      </div>
      <div className="mt-2 text-xs md:text-sm text-white/70 font-medium tracking-wide">
        {dimensionsLabel ? <span>{dimensionsLabel}</span> : null}
        {dimensionsLabel && squareFeet ? <span className="mx-2">·</span> : null}
        {squareFeet ? <span>{squareFeet.toLocaleString("en-US")} sq ft</span> : null}
      </div>
    </div>
  )
}
