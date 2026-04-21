import { NextResponse } from "next/server"
import crypto from "node:crypto"
import { createClient } from "@/lib/supabase/server"

// POST /api/admin/upload
// body: multipart/form-data with field "file"
// Requires: authenticated admin session.
// Uploads to Supabase Storage bucket "media" under "uploads/<hash>_<name>"
// and returns { url, path }. Uses the service role key server-side so admin
// uploads work regardless of storage RLS on the anon client.
export async function POST(req: Request) {
  // Auth check: only logged-in users (admins) may upload.
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!SUPABASE_URL || !SERVICE_KEY) {
    return NextResponse.json({ error: "Storage not configured" }, { status: 500 })
  }

  const form = await req.formData()
  const file = form.get("file")
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
  }

  // Basic guardrails. Videos get a higher cap since 15MB won't cover even
  // a short 1080p clip.
  const isVideo = /^video\//.test(file.type || "")
  const maxBytes = isVideo ? 100 * 1024 * 1024 : 15 * 1024 * 1024
  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: `File exceeds ${isVideo ? 100 : 15}MB` },
      { status: 413 },
    )
  }
  const contentType = file.type || "application/octet-stream"
  if (!/^image\/|^video\/|^application\/pdf$/.test(contentType)) {
    return NextResponse.json(
      { error: `Unsupported type: ${contentType}` },
      { status: 415 },
    )
  }

  const ext = (file.name.split(".").pop() || "").toLowerCase().slice(0, 8)
  const safeName = file.name
    .replace(/[^\w.-]/g, "_")
    .slice(0, 80)
    .replace(/\.[^.]+$/, "") // strip extension — we'll append below
  const hash = crypto.randomBytes(6).toString("hex")
  const key = `uploads/${hash}_${safeName}${ext ? "." + ext : ""}`

  const buf = Buffer.from(await file.arrayBuffer())
  const up = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${encodeURI(key)}`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": contentType,
      "x-upsert": "true",
    },
    body: buf,
  })
  if (!up.ok) {
    const text = await up.text()
    return NextResponse.json({ error: `Upload failed: ${text}` }, { status: 500 })
  }

  const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/media/${encodeURI(key)}`
  return NextResponse.json({ url: publicUrl, path: key })
}
