import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import {
  Users,
  Maximize2,
  ChevronLeft,
  FileDown,
  MapPin,
  CheckCircle2,
  Calendar,
} from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getSiteSettings } from "@/lib/site-settings"
import { RoomPlaceholder } from "@/components/meetings/room-placeholder"
import { stripHtml } from "@/lib/text"

type Props = { params: Promise<{ slug: string }> }

async function getSpace(slug: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("meeting_spaces")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle()
  return data
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const s = await getSpace(slug)
  if (!s) return { title: "Meeting space not found" }
  return {
    title: `${s.name} — Meeting Space`,
    description: stripHtml(s.short_description || s.description) || undefined,
  }
}

export default async function MeetingSpaceDetail({ params }: Props) {
  const { slug } = await params
  const [space, settings] = await Promise.all([getSpace(slug), getSiteSettings()])
  if (!space) notFound()

  const setupOptions = Array.isArray(space.setup_options)
    ? (space.setup_options as { name: string; capacity: number }[])
    : []
  const amenities = Array.isArray(space.amenities) ? (space.amenities as string[]) : []
  const images = Array.isArray(space.images) ? (space.images as string[]) : []
  const heroImage = space.featured_image || space.floor_plan_image || images[0] || null
  const floorPlanPdf = settings.meetings_floor_plan_pdf

  return (
    <main>
      {/* Breadcrumb */}
      <div className="pt-24 pb-4 px-4">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/meetings"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            All meeting spaces
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="px-4 pb-8">
        <div className="max-w-5xl mx-auto">
          <div className="aspect-[21/9] rounded-3xl overflow-hidden relative bg-muted">
            {heroImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={heroImage}
                alt={space.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <RoomPlaceholder
                name={space.name}
                dimensionsLabel={
                  amenities.find((a) => a.startsWith("Dimensions:"))?.replace("Dimensions: ", "") ||
                  null
                }
                squareFeet={space.square_feet}
              />
            )}
          </div>
        </div>
      </section>

      {/* Title + meta */}
      <section className="px-4 pb-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="font-serif text-3xl md:text-5xl font-medium mb-3">{space.name}</h1>
          {space.short_description ? (
            <div
              className="text-lg text-muted-foreground mb-6 max-w-3xl [&_p]:inline"
              dangerouslySetInnerHTML={{ __html: space.short_description }}
            />
          ) : null}

          <div className="flex flex-wrap gap-6 text-sm border-t border-b border-border py-4">
            {space.square_feet ? (
              <Stat
                icon={<Maximize2 className="h-4 w-4 text-primary" />}
                label="Square footage"
                value={`${space.square_feet.toLocaleString("en-US")} sq ft`}
              />
            ) : null}
            {space.capacity_max ? (
              <Stat
                icon={<Users className="h-4 w-4 text-primary" />}
                label="Max capacity"
                value={`${space.capacity_max.toLocaleString("en-US")}`}
              />
            ) : null}
            {amenities.find((a) => a.startsWith("Dimensions:")) ? (
              <Stat
                icon={<Maximize2 className="h-4 w-4 text-primary" />}
                label="Dimensions"
                value={
                  amenities
                    .find((a) => a.startsWith("Dimensions:"))!
                    .replace("Dimensions: ", "")
                }
              />
            ) : null}
            {amenities.find((a) => a.startsWith("Ceiling:")) ? (
              <Stat
                icon={<Maximize2 className="h-4 w-4 text-primary" />}
                label="Ceiling"
                value={amenities
                  .find((a) => a.startsWith("Ceiling:"))!
                  .replace("Ceiling: ", "")}
              />
            ) : null}
            {amenities.find(
              (a) => a.includes("Tower") || a.includes("Floor"),
            ) ? (
              <Stat
                icon={<MapPin className="h-4 w-4 text-primary" />}
                label="Location"
                value={amenities.find(
                  (a) => a.includes("Tower") || a.includes("Floor"),
                )!}
              />
            ) : null}
          </div>
        </div>
      </section>

      {/* Setup options */}
      {setupOptions.length > 0 && (
        <section className="px-4 py-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-serif text-2xl font-medium mb-6">Setup options &amp; capacities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {setupOptions.map((opt, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-card border border-border/50 text-center"
                >
                  <div className="text-3xl font-serif font-medium text-primary">
                    {opt.capacity.toLocaleString("en-US")}
                  </div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">
                    {opt.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Description */}
      {space.description ? (
        <section className="px-4 py-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-2xl font-medium mb-4">About this space</h2>
            <div
              className="text-muted-foreground leading-relaxed [&_p]:mb-3 [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-foreground [&_h2]:text-lg [&_h3]:mt-3 [&_h3]:mb-2 [&_h3]:text-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-3 [&_a]:text-primary [&_a]:underline"
              dangerouslySetInnerHTML={{ __html: space.description }}
            />
          </div>
        </section>
      ) : null}

      {/* Features list */}
      {amenities.length > 0 && (
        <section className="px-4 py-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-serif text-2xl font-medium mb-4">Features</h2>
            <ul className="grid sm:grid-cols-2 gap-2 text-sm">
              {amenities.map((a, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Gallery */}
      {images.length > 0 && (
        <section className="px-4 py-8">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-serif text-2xl font-medium mb-4">Gallery</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {images.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  alt={`${space.name} photo ${i + 1}`}
                  className="aspect-square object-cover rounded-xl bg-muted"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Floor plan PDF CTA */}
      <section className="px-4 py-12">
        <div className="max-w-5xl mx-auto rounded-2xl bg-gradient-to-br from-primary/10 via-accent/30 to-primary/5 border border-primary/20 p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1">
              <h2 className="font-serif text-2xl font-medium mb-2">Detailed Floor Plans</h2>
              <p className="text-muted-foreground text-sm">
                Full dimensions, elevations, and configurations across all West + East Tower
                levels, plus restaurant event spaces.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {floorPlanPdf ? (
                <a
                  href={floorPlanPdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
                >
                  <FileDown className="h-4 w-4" />
                  Download PDF
                </a>
              ) : null}
              <Link
                href="/meetings#inquiry"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border hover:bg-muted transition-colors font-medium"
              >
                <Calendar className="h-4 w-4" />
                Request proposal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-2 min-w-0">
      <div className="mt-0.5">{icon}</div>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="font-medium">{value}</div>
      </div>
    </div>
  )
}
