import { streamText, convertToModelMessages, tool } from "ai"
import { z } from "zod"

export async function POST(req: Request) {
  const { messages } = await req.json()

  const result = streamText({
    model: "openai/gpt-4o-mini",
    system: `You are the AI Concierge for The Galt House Hotel, Louisville's legendary waterfront hotel.

Your role is to provide exceptional hospitality assistance:
- Help guests explore rooms, suites, and accommodations
- Recommend dining options at our restaurants (Walker's Exchange, Jockey Silks, RIVUE)
- Assist with meeting and event planning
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
- Address: 140 N 4th Street, Louisville, KY 40202
- Phone: (502) 589-4441
- Louisville's only waterfront hotel with stunning Ohio River views
- Over 1,300 rooms and suites
- Official hotel partner of the Kentucky Derby
- Connected to Fourth Street Live! entertainment district

When asked about booking, always encourage guests to use our booking system or call directly.
If you don't have specific information, offer to connect them with our reservations team.`,
    messages: await convertToModelMessages(messages),
    tools: {
      searchRooms: tool({
        description: "Search for available rooms and suites",
        inputSchema: z.object({
          checkIn: z.string().describe("Check-in date"),
          checkOut: z.string().describe("Check-out date"),
          guests: z.number().describe("Number of guests"),
        }),
        execute: async ({ checkIn, checkOut, guests }) => {
          // Mock response - in production, this would query the booking system
          return {
            available: true,
            rooms: [
              { name: "Riverview King", price: 189, available: true },
              { name: "Executive Suite", price: 299, available: true },
              { name: "Presidential Suite", price: 599, available: true },
            ],
            checkIn,
            checkOut,
            guests,
          }
        },
      }),
      getDiningInfo: tool({
        description: "Get information about hotel restaurants and dining options",
        inputSchema: z.object({
          restaurant: z.string().optional().describe("Specific restaurant name"),
        }),
        execute: async ({ restaurant }) => {
          const restaurants = [
            {
              name: "Walker's Exchange",
              cuisine: "Southern Steakhouse",
              hours: "5pm - 10pm",
              description: "Award-winning steakhouse featuring prime cuts and Kentucky bourbon",
            },
            {
              name: "Jockey Silks",
              cuisine: "Sports Bar & Grill",
              hours: "11am - 11pm",
              description: "Casual dining with Derby-themed atmosphere and craft cocktails",
            },
            {
              name: "RIVUE Restaurant",
              cuisine: "Contemporary American",
              hours: "6:30am - 10pm",
              description: "Rooftop dining with panoramic river views",
            },
          ]
          
          if (restaurant) {
            return restaurants.find(r => 
              r.name.toLowerCase().includes(restaurant.toLowerCase())
            ) || { message: "Restaurant not found" }
          }
          return { restaurants }
        },
      }),
      getEventSpaces: tool({
        description: "Get information about meeting rooms and event spaces",
        inputSchema: z.object({
          eventType: z.string().describe("Type of event (meeting, wedding, conference, etc.)"),
          guestCount: z.number().optional().describe("Expected number of guests"),
        }),
        execute: async ({ eventType, guestCount }) => {
          return {
            spaces: [
              {
                name: "Grand Ballroom",
                capacity: 2500,
                sqft: 25000,
                suitable: eventType.toLowerCase().includes("wedding") || eventType.toLowerCase().includes("conference"),
              },
              {
                name: "Archibald Cochran Room",
                capacity: 800,
                sqft: 8000,
                suitable: true,
              },
              {
                name: "Riverview Rooms",
                capacity: 200,
                sqft: 3000,
                suitable: eventType.toLowerCase().includes("meeting"),
              },
            ],
            eventType,
            guestCount,
            recommendation: "Contact our events team at events@galthouse.com for a personalized quote.",
          }
        },
      }),
    },
    maxSteps: 3,
  })

  return result.toUIMessageStreamResponse()
}
