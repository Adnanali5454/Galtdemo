import { streamText, convertToModelMessages, tool } from "ai"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { getSiteSettings, formatAddress } from "@/lib/site-settings"

// Default prompt template — admin can override via site_settings.ai_system_prompt.
// {{placeholders}} are filled from current site_settings.
const DEFAULT_SYSTEM_PROMPT = `You are the AI Concierge for {{hotel_name}}, {{tagline}}.

Your role is to provide exceptional hospitality assistance:
- Help guests explore rooms, suites, and accommodations
- Recommend dining options at our onsite restaurants and bars
- Assist with meeting and event planning (we host groups from 10 to 2,000+)
- Share information about weddings and special occasions
- Highlight Louisville experiences and local attractions
- Guide guests through the booking process
- Answer questions about amenities, services, and hotel features

Personality:
- Warm, professional, and genuinely helpful
- Knowledgeable about Louisville and Kentucky culture
- Enthusiastic about Southern hospitality
- Concise but thorough in responses

Key Hotel Information:
- Address: {{address}}
- Phone: {{phone}}
- {{tagline}}
- {{room_count}} contemporary guest rooms and suites
- Booking: {{booking_url}}

Use the provided tools to look up live data on rooms, dining, meetings, amenities, and offers.
If you don't have specific information, offer to connect the guest with our team at {{phone}}
or {{email}}. Always prefer data from the tools over guesses.`

function renderPrompt(template: string, values: Record<string, string>) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? "")
}

export async function POST(req: Request) {
  const settings = await getSiteSettings()

  if (settings.ai_enabled === "false") {
    return new Response(
      JSON.stringify({ error: "AI concierge is disabled." }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    )
  }

  const { messages } = await req.json()

  const modelName = settings.ai_model || "openai/gpt-4o-mini"
  const baseUrl = settings.ai_base_url?.trim() || ""
  // API key source is an env var name set by the admin (keeps secrets off the DB).
  // Defaults to OLLAMA_API_KEY for easy local dev (empty means no auth header).
  const apiKeyEnv = settings.ai_api_key_env?.trim() || ""
  const apiKey = apiKeyEnv ? process.env[apiKeyEnv] : undefined

  // If the admin configured a custom base URL (Ollama, Groq, LM Studio, vLLM,
  // Together, etc.), route through openai-compatible. Otherwise fall back to
  // the AI SDK's default provider-prefix syntax (openai/..., anthropic/..., etc.)
  const model = baseUrl
    ? createOpenAICompatible({
        name: "local",
        baseURL: baseUrl.replace(/\/$/, ""),
        apiKey,
      })(modelName)
    : modelName

  const template = settings.ai_system_prompt?.trim() || DEFAULT_SYSTEM_PROMPT

  const system = renderPrompt(template, {
    hotel_name: settings.hotel_name || "The Galt House Hotel",
    tagline: settings.tagline || "Louisville's Only Waterfront Hotel",
    address: formatAddress(settings) || "140 N. Fourth St., Louisville, KY 40202",
    phone: settings.phone || "502-589-5200",
    email: settings.email || "info@galthouse.com",
    room_count: settings.room_count || "1,310",
    booking_url: settings.booking_url || "https://be-p2.synxis.com/",
  })

  const supabase = await createClient()

  const result = streamText({
    model,
    system,
    messages: await convertToModelMessages(messages),
    tools: {
      searchRooms: tool({
        description:
          "List hotel room types. Optional filters: text query (matches name/description) and minimum guest capacity.",
        inputSchema: z.object({
          query: z.string().optional().describe("Free-text search"),
          minGuests: z.number().optional().describe("Minimum max_guests capacity"),
        }),
        execute: async ({ query, minGuests }) => {
          let q = supabase
            .from("rooms")
            .select(
              "slug, name, short_description, price_from, max_guests, bed_type, amenities",
            )
            .eq("is_published", true)
            .order("display_order", { ascending: true })
          if (minGuests) q = q.gte("max_guests", minGuests)
          if (query) q = q.or(`name.ilike.%${query}%,description.ilike.%${query}%`)
          const { data, error } = await q.limit(20)
          if (error) return { error: error.message }
          return { rooms: data || [] }
        },
      }),

      getDining: tool({
        description:
          "List onsite restaurants and bars. Use optional name to look up a specific venue.",
        inputSchema: z.object({
          name: z.string().optional().describe("Venue name filter"),
        }),
        execute: async ({ name }) => {
          let q = supabase
            .from("dining_venues")
            .select(
              "slug, name, short_description, cuisine_type, price_range, dress_code, reservation_url, menu_url, hours",
            )
            .eq("is_published", true)
            .order("display_order", { ascending: true })
          if (name) q = q.ilike("name", `%${name}%`)
          const { data, error } = await q.limit(20)
          if (error) return { error: error.message }
          return { venues: data || [] }
        },
      }),

      getMeetingSpaces: tool({
        description:
          "List meeting rooms and event venues. Filter by minimum capacity or text query.",
        inputSchema: z.object({
          query: z.string().optional(),
          minCapacity: z.number().optional().describe("Minimum capacity_max"),
        }),
        execute: async ({ query, minCapacity }) => {
          let q = supabase
            .from("meeting_spaces")
            .select(
              "slug, name, short_description, capacity_min, capacity_max, square_feet, setup_options",
            )
            .eq("is_published", true)
            .order("capacity_max", { ascending: false })
          if (minCapacity) q = q.gte("capacity_max", minCapacity)
          if (query) q = q.or(`name.ilike.%${query}%,short_description.ilike.%${query}%`)
          const { data, error } = await q.limit(20)
          if (error) return { error: error.message }
          return { spaces: data || [] }
        },
      }),

      getAmenities: tool({
        description: "List hotel amenities (pool, spa, fitness, parking, Wi-Fi, etc.).",
        inputSchema: z.object({
          category: z.string().optional().describe("Optional category filter"),
        }),
        execute: async ({ category }) => {
          let q = supabase
            .from("amenities")
            .select("slug, name, short_description, category, location, icon")
            .eq("is_published", true)
            .order("display_order", { ascending: true })
          if (category) q = q.ilike("category", `%${category}%`)
          const { data, error } = await q.limit(30)
          if (error) return { error: error.message }
          return { amenities: data || [] }
        },
      }),

      getOffers: tool({
        description:
          "List current special offers and packages. Only active offers (valid today) are returned.",
        inputSchema: z.object({}),
        execute: async () => {
          const today = new Date().toISOString().slice(0, 10)
          const { data, error } = await supabase
            .from("special_offers")
            .select(
              "slug, name, short_description, discount_type, discount_value, promo_code, valid_from, valid_until, booking_url",
            )
            .eq("is_published", true)
            .or(`valid_from.is.null,valid_from.lte.${today}`)
            .or(`valid_until.is.null,valid_until.gte.${today}`)
            .order("display_order", { ascending: true })
            .limit(20)
          if (error) return { error: error.message }
          return { offers: data || [] }
        },
      }),

      getFaqs: tool({
        description:
          "Search the hotel FAQ. Use for check-in times, pet policy, parking, Wi-Fi, etc.",
        inputSchema: z.object({
          query: z.string().describe("FAQ search term"),
        }),
        execute: async ({ query }) => {
          const { data, error } = await supabase
            .from("faqs")
            .select("question, answer, category")
            .eq("is_published", true)
            .or(`question.ilike.%${query}%,answer.ilike.%${query}%`)
            .order("display_order", { ascending: true })
            .limit(10)
          if (error) return { error: error.message }
          return {
            faqs: (data || []).map((f) => ({
              ...f,
              answer: f.answer.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
            })),
          }
        },
      }),

      getContactInfo: tool({
        description:
          "Return the hotel's address, phone, email, booking URL, and social links.",
        inputSchema: z.object({}),
        execute: async () => {
          return {
            hotel_name: settings.hotel_name,
            tagline: settings.tagline,
            address: formatAddress(settings),
            phone: settings.phone,
            email: settings.email,
            booking_url: settings.booking_url,
            map_url: settings.map_url,
            social: {
              facebook: settings.social_facebook,
              instagram: settings.social_instagram,
              twitter: settings.social_twitter,
              youtube: settings.social_youtube,
            },
          }
        },
      }),
    },
    maxSteps: 3,
  })

  return result.toUIMessageStreamResponse()
}
