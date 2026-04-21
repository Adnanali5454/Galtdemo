import Image from "next/image"
import { isVideoUrl, isEmbedVideoUrl, embedUrlFor } from "@/lib/media"

export type PageBlock =
  | { type: "hero"; heading?: string; subheading?: string; image?: string | null; video?: string | null }
  | { type: "rich_text"; html: string }
  | { type: "image"; src: string; alt?: string }
  | { type: "image_grid"; images: { src: string; alt?: string }[] }
  | { type: "video"; src: string; caption?: string; autoplay?: boolean; loop?: boolean; muted?: boolean; poster?: string }
  | { type: "cta"; heading?: string; body?: string; button_text?: string; button_url?: string }
  | { type: "divider" }

export function PageRenderer({ blocks }: { blocks: PageBlock[] }) {
  return (
    <div className="[&_h2]:font-serif [&_h2]:text-3xl [&_h2]:text-foreground [&_h2]:mb-4 [&_h2]:mt-8 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:text-foreground [&_h3]:mb-3 [&_h3]:mt-6 [&_p]:mb-4 [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_a]:text-primary [&_a]:underline hover:[&_a]:no-underline [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_li]:mb-2 [&_li]:text-muted-foreground">
      {blocks.map((block, i) => (
        <Block key={i} block={block} first={i === 0} />
      ))}
    </div>
  )
}

function Block({ block, first }: { block: PageBlock; first: boolean }) {
  switch (block.type) {
    case "hero":
      return (
        <section className="relative w-full">
          {block.video || block.image ? (
            <div className="relative aspect-[21/9] w-full overflow-hidden bg-muted">
              {block.video ? (
                <video
                  src={block.video}
                  className="absolute inset-0 h-full w-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={block.image || undefined}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={block.image!}
                  alt={block.heading || ""}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-12 text-white">
                {block.heading ? (
                  <h1 className="font-serif text-3xl md:text-5xl lg:text-6xl max-w-4xl drop-shadow-md">
                    {block.heading}
                  </h1>
                ) : null}
                {block.subheading ? (
                  <p className="mt-3 max-w-2xl text-sm md:text-lg text-white/90 drop-shadow">
                    {block.subheading}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="bg-primary/5 border-b border-border/50 py-16 md:py-24 px-4 md:px-12 text-center">
              {block.heading ? (
                <h1 className="font-serif text-3xl md:text-5xl text-foreground">
                  {block.heading}
                </h1>
              ) : null}
              {block.subheading ? (
                <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">{block.subheading}</p>
              ) : null}
            </div>
          )}
        </section>
      )

    case "rich_text":
      return (
        <section className={`mx-auto max-w-3xl px-4 ${first ? "py-8" : "py-4"}`}>
          <div dangerouslySetInnerHTML={{ __html: block.html }} />
        </section>
      )

    case "image":
      return (
        <section className="mx-auto max-w-5xl px-4 py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.src}
            alt={block.alt || ""}
            className="w-full rounded-lg shadow-sm"
            loading="lazy"
          />
          {block.alt ? (
            <p className="mt-2 text-sm text-muted-foreground text-center">{block.alt}</p>
          ) : null}
        </section>
      )

    case "image_grid":
      return (
        <section className="mx-auto max-w-6xl px-4 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {block.images.map((img, i) => {
              if (isVideoUrl(img.src)) {
                return (
                  <video
                    key={i}
                    src={img.src}
                    className="w-full aspect-[4/3] object-cover rounded-md shadow-sm"
                    controls
                    playsInline
                    muted
                  />
                )
              }
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={img.src}
                  alt={img.alt || ""}
                  className="w-full aspect-[4/3] object-cover rounded-md shadow-sm"
                  loading="lazy"
                />
              )
            })}
          </div>
        </section>
      )

    case "video": {
      const embed = isEmbedVideoUrl(block.src) ? embedUrlFor(block.src) : null
      return (
        <section className="mx-auto max-w-5xl px-4 py-6">
          <div className="aspect-video rounded-xl overflow-hidden bg-muted shadow-sm">
            {embed ? (
              <iframe
                src={embed}
                className="w-full h-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                title={block.caption || "Video"}
              />
            ) : (
              <video
                src={block.src}
                className="w-full h-full object-cover"
                controls
                playsInline
                autoPlay={block.autoplay}
                loop={block.loop}
                muted={block.muted || block.autoplay}
                poster={block.poster}
              />
            )}
          </div>
          {block.caption ? (
            <p className="mt-2 text-sm text-muted-foreground text-center">{block.caption}</p>
          ) : null}
        </section>
      )
    }

    case "cta":
      return (
        <section className="mx-auto max-w-4xl px-4 py-12 text-center">
          {block.heading ? (
            <h2 className="font-serif text-3xl md:text-4xl text-foreground">{block.heading}</h2>
          ) : null}
          {block.body ? (
            <p className="mt-4 text-muted-foreground">{block.body}</p>
          ) : null}
          {block.button_text && block.button_url ? (
            <a
              href={block.button_url}
              className="mt-6 inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              {block.button_text}
            </a>
          ) : null}
        </section>
      )

    case "divider":
      return <hr className="mx-auto max-w-4xl border-border/50 my-8" />

    default:
      return null
  }
}
