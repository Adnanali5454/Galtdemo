import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getSiteSettings, formatAddress } from "@/lib/site-settings"
import { buildSynxisBookingUrl } from "@/lib/booking"

// Lightweight JSON-RPC Model Context Protocol endpoint.
// Implements the handful of MCP methods Claude / other MCP clients use to
// discover and call tools. Runs over plain POST + SSE-friendly JSON so it
// works inside Next.js route handlers without a separate process.
//
// Clients point at  https://<your-site>/api/mcp  and can:
//   - initialize                → server info
//   - tools/list                → 8 booking + content tools
//   - tools/call                → actually run one
//   - resources/list + read     → fetch published page content as context
//
// No API key yet (public read, public reservation intent write). When you
// need auth, wrap this route in the admin-check from /api/admin/upload.

interface JsonRpcRequest {
  jsonrpc: "2.0"
  id?: string | number | null
  method: string
  params?: Record<string, unknown>
}

function rpcResult(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, result })
}
function rpcError(
  id: string | number | null | undefined,
  code: number,
  message: string,
) {
  return NextResponse.json({
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message },
  })
}

// Tool definitions visible to any MCP client
const tools = [
  {
    name: "search_rooms",
    description:
      "List hotel rooms. Filter by minimum guest capacity or a free-text query.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "free-text search" },
        min_guests: { type: "integer", description: "minimum max_guests" },
      },
    },
  },
  {
    name: "list_dining",
    description: "List onsite restaurants and bars.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "filter by name substring" },
      },
    },
  },
  {
    name: "list_meeting_spaces",
    description: "List meeting and event venues, optionally filtered by minimum capacity.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        min_capacity: { type: "integer" },
      },
    },
  },
  {
    name: "list_amenities",
    description: "List hotel amenities.",
    inputSchema: {
      type: "object",
      properties: { category: { type: "string" } },
    },
  },
  {
    name: "list_offers",
    description: "List currently-valid special offers / packages.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_contact_info",
    description: "Return the hotel's address, phone, email, booking URL.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "build_booking_url",
    description:
      "Build a pre-filled Synxis booking URL for the guest to click. Requires check-in, check-out, and guest counts.",
    inputSchema: {
      type: "object",
      required: ["check_in", "check_out"],
      properties: {
        check_in: { type: "string", description: "YYYY-MM-DD" },
        check_out: { type: "string", description: "YYYY-MM-DD" },
        adults: { type: "integer", default: 2 },
        children: { type: "integer", default: 0 },
        rooms: { type: "integer", default: 1 },
        promo_code: { type: "string" },
      },
    },
  },
  {
    name: "create_reservation_intent",
    description:
      "Log a guest's intent to book so ops can follow up. Also returns the Synxis URL.",
    inputSchema: {
      type: "object",
      required: ["check_in", "check_out", "guest_email"],
      properties: {
        check_in: { type: "string" },
        check_out: { type: "string" },
        adults: { type: "integer" },
        children: { type: "integer" },
        guest_name: { type: "string" },
        guest_email: { type: "string" },
        guest_phone: { type: "string" },
        room_slug: { type: "string" },
        promo_code: { type: "string" },
        notes: { type: "string" },
      },
    },
  },
]

async function runTool(name: string, args: Record<string, unknown>) {
  const supabase = await createClient()
  switch (name) {
    case "search_rooms": {
      let q = supabase
        .from("rooms")
        .select("slug, name, short_description, price_from, max_guests, bed_type, amenities")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
      if (typeof args.min_guests === "number") q = q.gte("max_guests", args.min_guests)
      if (typeof args.query === "string" && args.query) {
        q = q.or(`name.ilike.%${args.query}%,description.ilike.%${args.query}%`)
      }
      const { data, error } = await q.limit(20)
      if (error) throw new Error(error.message)
      return { rooms: data }
    }
    case "list_dining": {
      let q = supabase
        .from("dining_venues")
        .select("slug, name, short_description, cuisine_type, price_range, dress_code, reservation_url, menu_url, hours")
        .eq("is_published", true)
      if (typeof args.name === "string" && args.name) q = q.ilike("name", `%${args.name}%`)
      const { data, error } = await q.limit(20)
      if (error) throw new Error(error.message)
      return { venues: data }
    }
    case "list_meeting_spaces": {
      let q = supabase
        .from("meeting_spaces")
        .select("slug, name, short_description, capacity_min, capacity_max, square_feet, setup_options")
        .eq("is_published", true)
        .order("capacity_max", { ascending: false })
      if (typeof args.min_capacity === "number") q = q.gte("capacity_max", args.min_capacity)
      if (typeof args.query === "string" && args.query) {
        q = q.or(`name.ilike.%${args.query}%,short_description.ilike.%${args.query}%`)
      }
      const { data, error } = await q.limit(30)
      if (error) throw new Error(error.message)
      return { spaces: data }
    }
    case "list_amenities": {
      let q = supabase
        .from("amenities")
        .select("slug, name, short_description, category, location, icon")
        .eq("is_published", true)
      if (typeof args.category === "string" && args.category)
        q = q.ilike("category", `%${args.category}%`)
      const { data, error } = await q.limit(30)
      if (error) throw new Error(error.message)
      return { amenities: data }
    }
    case "list_offers": {
      const today = new Date().toISOString().slice(0, 10)
      const { data, error } = await supabase
        .from("special_offers")
        .select(
          "slug, name, short_description, discount_type, discount_value, promo_code, valid_from, valid_until, booking_url",
        )
        .eq("is_published", true)
        .or(`valid_from.is.null,valid_from.lte.${today}`)
        .or(`valid_until.is.null,valid_until.gte.${today}`)
        .limit(20)
      if (error) throw new Error(error.message)
      return { offers: data }
    }
    case "get_contact_info": {
      const s = await getSiteSettings()
      return {
        hotel_name: s.hotel_name,
        tagline: s.tagline,
        address: formatAddress(s),
        phone: s.phone,
        email: s.email,
        booking_url: s.booking_url,
      }
    }
    case "build_booking_url": {
      const s = await getSiteSettings()
      return {
        url: buildSynxisBookingUrl({
          settings: s,
          checkIn: (args.check_in as string) || null,
          checkOut: (args.check_out as string) || null,
          adults: Number(args.adults ?? 2),
          children: Number(args.children ?? 0),
          rooms: Number(args.rooms ?? 1),
          promoCode: (args.promo_code as string) || null,
        }),
      }
    }
    case "create_reservation_intent": {
      const s = await getSiteSettings()
      const row = {
        source: "mcp_ai",
        status: "initiated",
        guest_name: (args.guest_name as string) || null,
        guest_email: (args.guest_email as string) || null,
        guest_phone: (args.guest_phone as string) || null,
        check_in: (args.check_in as string) || null,
        check_out: (args.check_out as string) || null,
        adults: (args.adults as number) ?? 2,
        children: (args.children as number) ?? 0,
        room_slug: (args.room_slug as string) || null,
        promo_code: (args.promo_code as string) || null,
        notes: (args.notes as string) || null,
      }
      const { data, error } = await supabase
        .from("reservations")
        .insert(row)
        .select("id")
        .single()
      if (error) throw new Error(error.message)
      return {
        reservation_id: data.id,
        booking_url: buildSynxisBookingUrl({
          settings: s,
          checkIn: row.check_in,
          checkOut: row.check_out,
          adults: row.adults,
          children: row.children,
          rooms: 1,
          promoCode: row.promo_code,
        }),
      }
    }
    default:
      throw new Error(`Unknown tool: ${name}`)
  }
}

export async function POST(req: Request) {
  let body: JsonRpcRequest
  try {
    body = (await req.json()) as JsonRpcRequest
  } catch {
    return rpcError(null, -32700, "Parse error")
  }
  if (body.jsonrpc !== "2.0" || typeof body.method !== "string") {
    return rpcError(body.id, -32600, "Invalid Request")
  }

  try {
    switch (body.method) {
      case "initialize":
        return rpcResult(body.id, {
          protocolVersion: "2024-11-05",
          serverInfo: { name: "galt-house-mcp", version: "1.0.0" },
          capabilities: { tools: {}, resources: { subscribe: false } },
        })
      case "tools/list":
        return rpcResult(body.id, { tools })
      case "tools/call": {
        const p = body.params as { name?: string; arguments?: Record<string, unknown> }
        if (!p?.name) return rpcError(body.id, -32602, "Missing tool name")
        const result = await runTool(p.name, p.arguments || {})
        return rpcResult(body.id, {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        })
      }
      case "resources/list":
        return rpcResult(body.id, {
          resources: [
            {
              uri: "galthouse://pages",
              name: "All published pages",
              description:
                "Read-only access to published page content for grounding AI responses.",
              mimeType: "application/json",
            },
          ],
        })
      case "resources/read": {
        const p = body.params as { uri?: string }
        if (p?.uri !== "galthouse://pages") {
          return rpcError(body.id, -32602, "Unknown resource URI")
        }
        const supabase = await createClient()
        const { data } = await supabase
          .from("pages")
          .select("slug, title, hero_title, hero_subtitle, meta_description, content")
          .eq("is_published", true)
        return rpcResult(body.id, {
          contents: [
            {
              uri: p.uri,
              mimeType: "application/json",
              text: JSON.stringify(data || [], null, 2),
            },
          ],
        })
      }
      case "ping":
        return rpcResult(body.id, {})
      default:
        return rpcError(body.id, -32601, `Method not found: ${body.method}`)
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Internal error"
    return rpcError(body.id, -32603, msg)
  }
}

export async function GET() {
  return NextResponse.json({
    name: "Galt House MCP server",
    transport: "HTTP JSON-RPC 2.0",
    methods: ["initialize", "tools/list", "tools/call", "resources/list", "resources/read", "ping"],
    tools: tools.map((t) => ({ name: t.name, description: t.description })),
    docs: "POST JSON-RPC 2.0 requests to this endpoint.",
  })
}
