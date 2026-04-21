"use client"

import { useState } from "react"
import {
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Image as ImageIcon,
  Images,
  Type,
  Heading,
  Megaphone,
  Minus,
  Video as VideoIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ImageUpload } from "@/components/admin/image-upload"
import { RichTextEditor } from "@/components/admin/rich-text-editor"
import type { PageBlock } from "@/components/page-blocks/page-renderer"

type BlockType = PageBlock["type"]

const BLOCK_META: Record<
  BlockType,
  { label: string; icon: React.ComponentType<{ className?: string }>; description: string }
> = {
  hero: { label: "Hero", icon: Heading, description: "Large title + image/video banner" },
  rich_text: { label: "Rich text", icon: Type, description: "Paragraphs, headings, lists" },
  image: { label: "Image", icon: ImageIcon, description: "Single centered image" },
  image_grid: { label: "Image grid", icon: Images, description: "Responsive gallery" },
  video: { label: "Video", icon: VideoIcon, description: "MP4/WebM or YouTube/Vimeo embed" },
  cta: { label: "CTA", icon: Megaphone, description: "Heading + button call-to-action" },
  divider: { label: "Divider", icon: Minus, description: "Horizontal rule" },
}

export function BlockEditor({
  value,
  onChange,
}: {
  value: PageBlock[]
  onChange: (next: PageBlock[]) => void
}) {
  const [showAdd, setShowAdd] = useState(false)

  function update(i: number, patch: Partial<PageBlock>) {
    const next = value.slice()
    next[i] = { ...next[i], ...patch } as PageBlock
    onChange(next)
  }

  function remove(i: number) {
    const next = value.slice()
    next.splice(i, 1)
    onChange(next)
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir
    if (j < 0 || j >= value.length) return
    const next = value.slice()
    const [b] = next.splice(i, 1)
    next.splice(j, 0, b)
    onChange(next)
  }

  function add(type: BlockType) {
    const next = value.slice()
    next.push(createBlock(type))
    onChange(next)
    setShowAdd(false)
  }

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No blocks yet. Click &ldquo;Add block&rdquo; below to start building this page.
        </div>
      ) : (
        value.map((block, i) => (
          <BlockCard
            key={i}
            block={block}
            canMoveUp={i > 0}
            canMoveDown={i < value.length - 1}
            onUp={() => move(i, -1)}
            onDown={() => move(i, 1)}
            onDelete={() => remove(i)}
            onChange={(patch) => update(i, patch)}
          />
        ))
      )}

      <div className="pt-2">
        {showAdd ? (
          <div className="rounded-lg border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">Add block</p>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {(Object.keys(BLOCK_META) as BlockType[]).map((t) => {
                const meta = BLOCK_META[t]
                const Icon = meta.icon
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => add(t)}
                    className="flex items-start gap-3 rounded-md border border-border p-3 text-left hover:bg-muted/50 transition-colors"
                  >
                    <Icon className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-medium text-foreground">{meta.label}</div>
                      <div className="text-xs text-muted-foreground">{meta.description}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowAdd(true)}
            className="w-full gap-2"
          >
            <Plus className="h-4 w-4" />
            Add block
          </Button>
        )}
      </div>
    </div>
  )
}

function BlockCard({
  block,
  canMoveUp,
  canMoveDown,
  onUp,
  onDown,
  onDelete,
  onChange,
}: {
  block: PageBlock
  canMoveUp: boolean
  canMoveDown: boolean
  onUp: () => void
  onDown: () => void
  onDelete: () => void
  onChange: (patch: Partial<PageBlock>) => void
}) {
  const meta = BLOCK_META[block.type]
  const Icon = meta.icon
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-foreground">{meta.label}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={onUp} disabled={!canMoveUp} title="Move up">
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDown}
            disabled={!canMoveDown}
            title="Move down"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            title="Delete block"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="p-4">
        <BlockFields
          block={block}
          onChange={(patch) => onChange(patch as Partial<PageBlock>)}
        />
      </div>
    </div>
  )
}

function BlockFields({
  block,
  onChange,
}: {
  block: PageBlock
  onChange: (patch: Partial<PageBlock>) => void
}) {
  switch (block.type) {
    case "hero":
      return (
        <div className="space-y-3">
          <Labeled label="Heading">
            <Input
              value={block.heading || ""}
              onChange={(e) => onChange({ heading: e.target.value })}
            />
          </Labeled>
          <Labeled label="Subheading">
            <Input
              value={block.subheading || ""}
              onChange={(e) => onChange({ subheading: e.target.value })}
            />
          </Labeled>
          <Labeled label="Background image (also used as video poster)">
            <ImageUpload
              value={block.image}
              onChange={(v) => onChange({ image: v })}
            />
          </Labeled>
          <Labeled label="Background video (optional — autoplays muted loop)">
            <ImageUpload
              value={block.video}
              onChange={(v) => onChange({ video: v })}
              accept="video/*"
            />
          </Labeled>
        </div>
      )

    case "rich_text":
      return (
        <Labeled label="Content">
          <RichTextEditor
            value={block.html || ""}
            onChange={(html) => onChange({ html })}
          />
        </Labeled>
      )

    case "image":
      return (
        <div className="space-y-3">
          <Labeled label="Image">
            <ImageUpload value={block.src} onChange={(v) => onChange({ src: v })} />
          </Labeled>
          <Labeled label="Alt text">
            <Input
              value={block.alt || ""}
              onChange={(e) => onChange({ alt: e.target.value })}
            />
          </Labeled>
        </div>
      )

    case "image_grid":
      return (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            One image per line. Format: <code>URL | alt text</code> (alt is optional).
          </p>
          <textarea
            value={(block.images || [])
              .map((im) => (im.alt ? `${im.src} | ${im.alt}` : im.src))
              .join("\n")}
            onChange={(e) => {
              const lines = e.target.value.split("\n")
              const images = lines
                .map((line) => {
                  const [src, alt] = line.split("|").map((s) => s.trim())
                  return src ? { src, alt: alt || "" } : null
                })
                .filter((x): x is { src: string; alt: string } => Boolean(x))
              onChange({ images })
            }}
            rows={6}
            className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm font-mono"
            placeholder="https://example.com/photo.jpg | River view at sunset"
          />
          {block.images && block.images.length ? (
            <div className="grid grid-cols-4 gap-2">
              {block.images.slice(0, 8).map((im, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={im.src}
                  alt={im.alt || ""}
                  className="aspect-square rounded object-cover bg-muted"
                />
              ))}
            </div>
          ) : null}
        </div>
      )

    case "video":
      return (
        <div className="space-y-3">
          <Labeled label="Video source" >
            <ImageUpload
              value={block.src}
              onChange={(v) => onChange({ src: v })}
              accept="video/*"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Upload MP4/WebM, or click &ldquo;Paste URL&rdquo; for a YouTube / Vimeo link.
            </p>
          </Labeled>
          <Labeled label="Caption (optional)">
            <Input
              value={block.caption || ""}
              onChange={(e) => onChange({ caption: e.target.value })}
            />
          </Labeled>
          <Labeled label="Poster image (shown before play)">
            <ImageUpload
              value={block.poster}
              onChange={(v) => onChange({ poster: v })}
            />
          </Labeled>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(block.autoplay)}
                onChange={(e) => onChange({ autoplay: e.target.checked })}
                className="h-4 w-4"
              />
              Autoplay
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(block.loop)}
                onChange={(e) => onChange({ loop: e.target.checked })}
                className="h-4 w-4"
              />
              Loop
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(block.muted)}
                onChange={(e) => onChange({ muted: e.target.checked })}
                className="h-4 w-4"
              />
              Muted
            </label>
          </div>
        </div>
      )

    case "cta":
      return (
        <div className="space-y-3">
          <Labeled label="Heading">
            <Input
              value={block.heading || ""}
              onChange={(e) => onChange({ heading: e.target.value })}
            />
          </Labeled>
          <Labeled label="Body">
            <textarea
              value={block.body || ""}
              onChange={(e) => onChange({ body: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm"
            />
          </Labeled>
          <div className="grid md:grid-cols-2 gap-3">
            <Labeled label="Button text">
              <Input
                value={block.button_text || ""}
                onChange={(e) => onChange({ button_text: e.target.value })}
              />
            </Labeled>
            <Labeled label="Button URL">
              <Input
                value={block.button_url || ""}
                onChange={(e) => onChange({ button_url: e.target.value })}
              />
            </Labeled>
          </div>
        </div>
      )

    case "divider":
      return (
        <p className="text-xs text-muted-foreground">
          Renders a simple horizontal rule. No options.
        </p>
      )
  }
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground block mb-1">{label}</label>
      {children}
    </div>
  )
}

function createBlock(type: BlockType): PageBlock {
  switch (type) {
    case "hero":
      return { type: "hero", heading: "", subheading: "", image: "", video: "" }
    case "rich_text":
      return { type: "rich_text", html: "" }
    case "image":
      return { type: "image", src: "", alt: "" }
    case "image_grid":
      return { type: "image_grid", images: [] }
    case "video":
      return { type: "video", src: "", caption: "", autoplay: false, loop: false, muted: true }
    case "cta":
      return { type: "cta", heading: "", body: "", button_text: "", button_url: "" }
    case "divider":
      return { type: "divider" }
  }
}
