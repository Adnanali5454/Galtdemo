import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// POST /api/reservations
// Logs a booking attempt to reservations table for analytics + future
// handoff when a real Synxis API integration ships. Body is a JSON row
// mirroring the reservations schema (guest info + stay details optional).
// Returns { id } on success.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const supabase = await createClient()
  const row = {
    source: (body.source as string | undefined) || "synxis_deeplink",
    status: "initiated",
    guest_name: body.guest_name || null,
    guest_email: body.guest_email || null,
    guest_phone: body.guest_phone || null,
    check_in: body.check_in || null,
    check_out: body.check_out || null,
    adults: Number.isFinite(body.adults) ? body.adults : null,
    children: Number.isFinite(body.children) ? body.children : null,
    room_slug: body.room_slug || null,
    promo_code: body.promo_code || null,
    notes: body.notes || null,
    user_agent: req.headers.get("user-agent"),
    referrer: req.headers.get("referer"),
  }

  const { data, error } = await supabase
    .from("reservations")
    .insert(row)
    .select("id")
    .single()
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ id: data.id })
}
