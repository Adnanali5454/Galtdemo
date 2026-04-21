import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { createClient } from "@/lib/supabase/server"
import { PageRenderer, type PageBlock } from "@/components/page-blocks/page-renderer"

type Props = { params: Promise<{ slug: string }> }

async function loadPage(slug: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("pages")
    .select("slug, title, meta_description, hero_image, hero_title, hero_subtitle, content, is_published")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle()
  if (error) {
    console.error("pages query error:", error.message)
    return null
  }
  return data
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await loadPage(slug)
  if (!page) return { title: "Not Found" }
  return {
    title: page.title,
    description: page.meta_description || undefined,
  }
}

export default async function SlugPage({ params }: Props) {
  const { slug } = await params
  const page = await loadPage(slug)
  if (!page) notFound()

  const blocks = (page.content as PageBlock[] | null) || []
  // If the stored content doesn't already lead with a hero, synthesize one
  // from the page-level hero_* fields so every page has a header.
  const hasLeadingHero = blocks.length > 0 && blocks[0].type === "hero"
  const renderBlocks: PageBlock[] = hasLeadingHero
    ? blocks
    : [
        {
          type: "hero" as const,
          heading: page.hero_title || page.title,
          subheading: page.hero_subtitle || undefined,
          image: page.hero_image,
        },
        ...blocks,
      ]

  return (
    <article>
      <PageRenderer blocks={renderBlocks} />
    </article>
  )
}
