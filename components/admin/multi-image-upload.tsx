"use client"

import { useRef, useState, type DragEvent } from "react"
import { Loader2, Upload, Trash2, ChevronUp, ChevronDown, Play } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { isVideoUrl } from "@/lib/media"

// Gallery uploader. Value is a JSON array of image URLs; items can be
// reordered, removed, or added via drag-drop / file picker.
// Used for fields backed by `images` JSONB columns (rooms.images,
// meeting_spaces.images, etc.) across the admin.
export function MultiImageUpload({
  value,
  onChange,
  accept = "image/*,video/*",
}: {
  value: string[] | null | undefined
  onChange: (next: string[]) => void
  accept?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const images = Array.isArray(value) ? value.filter((v) => typeof v === "string") : []

  async function uploadFiles(files: FileList | File[]) {
    setUploading(true)
    const next = images.slice()
    try {
      for (const file of Array.from(files)) {
        const form = new FormData()
        form.append("file", file)
        const res = await fetch("/api/admin/upload", { method: "POST", body: form })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || "Upload failed")
        next.push(json.url)
        onChange(next.slice()) // progressive update so user sees each new item
      }
      toast.success(`Uploaded ${files.length} ${files.length === 1 ? "image" : "images"}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed"
      toast.error(msg)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function onSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (files && files.length) uploadFiles(files)
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files)
  }

  function remove(i: number) {
    const next = images.slice()
    next.splice(i, 1)
    onChange(next)
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir
    if (j < 0 || j >= images.length) return
    const next = images.slice()
    const [m] = next.splice(i, 1)
    next.splice(j, 0, m)
    onChange(next)
  }

  return (
    <div className="space-y-3">
      {images.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="relative rounded-lg overflow-hidden border border-border bg-muted group"
            >
              {isVideoUrl(src) ? (
                <>
                  <video
                    src={src}
                    className="aspect-square w-full object-cover"
                    muted
                    playsInline
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-black/60 flex items-center justify-center">
                      <Play className="h-4 w-4 text-white fill-white" />
                    </div>
                  </div>
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              )}
              <div className="absolute inset-x-0 bottom-0 p-1 flex items-center justify-between gap-1 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    className="w-6 h-6 rounded bg-black/70 text-white hover:bg-black/90 disabled:opacity-30 flex items-center justify-center"
                    title="Move left"
                  >
                    <ChevronUp className="h-3 w-3 -rotate-90" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === images.length - 1}
                    className="w-6 h-6 rounded bg-black/70 text-white hover:bg-black/90 disabled:opacity-30 flex items-center justify-center"
                    title="Move right"
                  >
                    <ChevronDown className="h-3 w-3 -rotate-90" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="w-6 h-6 rounded bg-destructive/90 text-destructive-foreground hover:bg-destructive flex items-center justify-center"
                  title="Remove"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-black/60 text-white">
                {i + 1}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div
        onDrop={onDrop}
        onDragOver={(e) => {
          e.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        className={`rounded-md border border-dashed p-4 text-center transition-colors ${
          dragActive ? "border-primary bg-primary/5" : "border-border bg-muted/30"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          onChange={onSelect}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-2">
          <Upload className="h-5 w-5 text-muted-foreground" />
          <div className="text-xs text-muted-foreground">
            Drop images or videos here, or
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="gap-2"
          >
            {uploading ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <Upload className="h-3 w-3" />
                Choose files
              </>
            )}
          </Button>
          <p className="text-[11px] text-muted-foreground">
            You can pick multiple at once. Hover an image to reorder or remove.
          </p>
        </div>
      </div>
    </div>
  )
}
