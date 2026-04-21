"use client"

import { useRef, useState, type DragEvent } from "react"
import { Loader2, Upload, Link as LinkIcon, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { isVideoUrl, isEmbedVideoUrl, embedUrlFor } from "@/lib/media"

// Uploader for images (and PDFs where appropriate).
// Can be used as a drop-in replacement for a plain URL input.
// Shows a drag-drop / click zone, live preview of the current value,
// a button to remove, and a "Paste URL" fallback for external images.
export function ImageUpload({
  value,
  onChange,
  accept = "image/*",
  showUrlInput = true,
}: {
  value: string | null | undefined
  onChange: (url: string) => void
  accept?: string
  showUrlInput?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [showUrl, setShowUrl] = useState(false)

  async function uploadFile(file: File) {
    setUploading(true)
    try {
      const form = new FormData()
      form.append("file", file)
      const res = await fetch("/api/admin/upload", { method: "POST", body: form })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Upload failed")
      onChange(json.url)
      toast.success("Uploaded")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed"
      toast.error(msg)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function onSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) uploadFile(f)
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragActive(false)
    const f = e.dataTransfer.files?.[0]
    if (f) uploadFile(f)
  }

  function onDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragActive(true)
  }

  function onDragLeave() {
    setDragActive(false)
  }

  function clear() {
    onChange("")
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative inline-block">
          {isVideoUrl(value) ? (
            <video
              src={value}
              className="h-32 w-auto max-w-full rounded-md border border-border object-cover bg-muted"
              muted
              playsInline
              controls
            />
          ) : isEmbedVideoUrl(value) ? (
            <iframe
              src={embedUrlFor(value) || value}
              className="h-32 w-56 rounded-md border border-border bg-muted"
              allow="autoplay; encrypted-media"
              title="Video preview"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              className="h-32 w-auto max-w-full rounded-md border border-border object-cover bg-muted"
            />
          )}
          <button
            type="button"
            onClick={clear}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow hover:opacity-90"
            title="Remove"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`rounded-md border border-dashed p-4 text-center transition-colors ${
          dragActive ? "border-primary bg-primary/5" : "border-border bg-muted/30"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={onSelect}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-2">
          <Upload className="h-5 w-5 text-muted-foreground" />
          <div className="text-xs text-muted-foreground">
            {accept.includes("video") ? "Drop media here, or" : "Drop an image here, or"}
          </div>
          <div className="flex flex-wrap items-center gap-2 justify-center">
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
                  {value ? "Replace" : "Choose file"}
                </>
              )}
            </Button>
            {showUrlInput ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowUrl((v) => !v)}
                className="gap-2"
              >
                <LinkIcon className="h-3 w-3" />
                {showUrl ? "Hide URL" : "Paste URL"}
              </Button>
            ) : null}
          </div>
          {showUrlInput && showUrl ? (
            <Input
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder="https://…"
              className="mt-2 text-xs"
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
