import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// POST /api/form-submissions
// Body: { form_type, name?, email?, phone?, company?, message?, data?, page_path? }
// Logs the submission to public.form_submissions. `form_type` is required so
// we can route to the right inbox and filter in the admin.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== "object" || !body.form_type) {
    return NextResponse.json(
      { error: "form_type is required" },
      { status: 400 },
    )
  }

  const supabase = await createClient()
  const row = {
    form_type: String(body.form_type).slice(0, 40),
    name: body.name || null,
    email: body.email || null,
    phone: body.phone || null,
    company: body.company || null,
    message: body.message || null,
    data: body.data || {},
    page_path: body.page_path || null,
    user_agent: req.headers.get("user-agent"),
    referrer: req.headers.get("referer"),
  }
  const { data, error } = await supabase
    .from("form_submissions")
    .insert(row)
    .select("id")
    .single()
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ id: data.id })
}
