"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BlockEditor } from "@/components/admin/block-editor"
import type { PageBlock } from "@/components/page-blocks/page-renderer"

type PageRow = {
  id: string
  slug: string
  title: string
  meta_description: string | null
  hero_image: string | null
  hero_title: string | null
  hero_subtitle: string | null
  content: unknown
  is_published: boolean
}

export function PageEditForm({ page }: { page: PageRow }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState(page.title)
  const [metaDescription, setMetaDescription] = useState(page.meta_description || "")
  const [heroImage, setHeroImage] = useState(page.hero_image || "")
  const [heroTitle, setHeroTitle] = useState(page.hero_title || "")
  const [heroSubtitle, setHeroSubtitle] = useState(page.hero_subtitle || "")
  const [isPublished, setIsPublished] = useState(page.is_published)
  const [blocks, setBlocks] = useState<PageBlock[]>(() => {
    const raw = page.content
    return Array.isArray(raw) ? (raw as PageBlock[]) : []
  })

  async function handleSave() {
    setSaving(true)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("pages")
        .update({
          title,
          meta_description: metaDescription || null,
          hero_image: heroImage || null,
          hero_title: heroTitle || null,
          hero_subtitle: heroSubtitle || null,
          content: blocks,
          is_published: isPublished,
        })
        .eq("id", page.id)
      if (error) throw error
      toast.success("Saved")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save"
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main */}
      <div className="lg:col-span-2 space-y-5 bg-card border border-border rounded-xl p-6">
        <Field label="Title">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>

        <Field label="Meta description" hint="Used in SEO + social share. 150–160 chars ideal.">
          <textarea
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm"
          />
        </Field>

        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Hero title">
            <Input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
          </Field>
          <Field label="Hero subtitle">
            <Input value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} />
          </Field>
        </div>

        <Field label="Hero image URL" hint="Full URL. Upload widget coming in Phase 3.">
          <Input value={heroImage} onChange={(e) => setHeroImage(e.target.value)} />
          {heroImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={heroImage} alt="" className="mt-2 h-32 rounded object-cover bg-muted" />
          ) : null}
        </Field>

        <Field
          label="Content blocks"
          hint="Reorder, add, or remove blocks. The public page renders these in order."
        >
          <BlockEditor value={blocks} onChange={setBlocks} />
        </Field>
      </div>

      {/* Sidebar */}
      <div className="space-y-5">
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h3 className="font-medium text-foreground">Publish</h3>
          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4"
            />
            Published
          </label>
          <p className="text-xs text-muted-foreground">
            Unpublished pages return 404 on the public site.
          </p>
          <Button onClick={handleSave} disabled={saving} className="w-full gap-2">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save changes
              </>
            )}
          </Button>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 space-y-2 text-xs text-muted-foreground">
          <h3 className="font-medium text-foreground">Tips</h3>
          <p>Hero fields are used as fallbacks if the content array doesn&apos;t start with a hero block.</p>
          <p>Every edit updates <code>updated_at</code>, clearing upstream caches on next request.</p>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="text-sm font-medium text-foreground block mb-1">{label}</label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground mt-1">{hint}</p> : null}
    </div>
  )
}
