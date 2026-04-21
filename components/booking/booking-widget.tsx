"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Calendar, Users, ChevronDown, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

interface BookingWidgetProps {
  variant?: "hero" | "compact" | "sidebar"
  className?: string
  // Synxis deep-link config. Defaults to Galt House production IDs.
  synxisBaseUrl?: string
  synxisChainId?: string
  synxisHotelId?: string
}

export function BookingWidget({
  variant = "hero",
  className,
  synxisBaseUrl = "https://be-p2.synxis.com",
  synxisChainId = "5136",
  synxisHotelId = "88509",
}: BookingWidgetProps) {
  const [checkIn, setCheckIn] = useState<Date>()
  const [checkOut, setCheckOut] = useState<Date>()
  const [guests, setGuests] = useState({ adults: 2, children: 0, rooms: 1 })
  const [guestsOpen, setGuestsOpen] = useState(false)

  const handleBooking = async () => {
    const arrive = checkIn ? format(checkIn, "yyyy-MM-dd") : ""
    const depart = checkOut ? format(checkOut, "yyyy-MM-dd") : ""

    // Log the click-through so ops can see demand. Fire-and-forget;
    // never block the user if the log call fails.
    try {
      await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "synxis_deeplink",
          check_in: arrive || null,
          check_out: depart || null,
          adults: guests.adults,
          children: guests.children,
        }),
      })
    } catch {
      // ignore — booking must still proceed
    }

    const base = synxisBaseUrl.replace(/\/$/, "")
    const search = new URLSearchParams({
      hotel: synxisHotelId,
      chain: synxisChainId,
      level: "hotel",
      locale: "en-US",
      currency: "USD",
    })
    if (arrive) search.set("arrive", arrive)
    if (depart) search.set("depart", depart)
    search.set("adult", String(guests.adults))
    search.set("child", String(guests.children))
    search.set("rooms", String(guests.rooms))

    window.open(`${base}/?${search.toString()}`, "_blank")
  }

  if (variant === "compact") {
    return (
      <div className={cn("flex items-center gap-2 p-2 rounded-xl bg-card/80 backdrop-blur-md border border-border/50", className)}>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="text-xs">
              <Calendar className="h-3 w-3 mr-1" />
              {checkIn ? format(checkIn, "MMM d") : "Check in"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="single"
              selected={checkIn}
              onSelect={setCheckIn}
              disabled={(date) => date < new Date()}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        
        <span className="text-muted-foreground">-</span>
        
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="text-xs">
              {checkOut ? format(checkOut, "MMM d") : "Check out"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="single"
              selected={checkOut}
              onSelect={setCheckOut}
              disabled={(date) => date < (checkIn || new Date())}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        
        <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
          Book
        </Button>
      </div>
    )
  }

  return (
    <div className={cn(
      "relative p-6 rounded-2xl",
      "bg-card/60 backdrop-blur-xl border border-border/50",
      "shadow-2xl shadow-primary/5",
      className
    )}>
      {/* Futuristic glow effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/10 via-transparent to-primary/10 opacity-50" />
      
      <div className="relative">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="h-5 w-5 text-primary" />
          <h3 className="font-serif text-lg font-medium">Reserve Your Stay</h3>
        </div>
        
        <div className={cn(
          "grid gap-4",
          variant === "sidebar" ? "grid-cols-1" : "md:grid-cols-4"
        )}>
          {/* Check In */}
          <Popover>
            <PopoverTrigger asChild>
              <button className="group flex flex-col items-start p-4 rounded-xl bg-background/50 border border-border/50 hover:border-primary/50 hover:bg-background/80 transition-all text-left">
                <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Check In</span>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="font-medium">
                    {checkIn ? format(checkIn, "MMM d, yyyy") : "Select date"}
                  </span>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={checkIn}
                onSelect={setCheckIn}
                disabled={(date) => date < new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Check Out */}
          <Popover>
            <PopoverTrigger asChild>
              <button className="group flex flex-col items-start p-4 rounded-xl bg-background/50 border border-border/50 hover:border-primary/50 hover:bg-background/80 transition-all text-left">
                <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Check Out</span>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="font-medium">
                    {checkOut ? format(checkOut, "MMM d, yyyy") : "Select date"}
                  </span>
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={checkOut}
                onSelect={setCheckOut}
                disabled={(date) => date < (checkIn || new Date())}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Guests */}
          <Popover open={guestsOpen} onOpenChange={setGuestsOpen}>
            <PopoverTrigger asChild>
              <button className="group flex flex-col items-start p-4 rounded-xl bg-background/50 border border-border/50 hover:border-primary/50 hover:bg-background/80 transition-all text-left">
                <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Guests</span>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="font-medium">
                    {guests.adults + guests.children} Guest{guests.adults + guests.children !== 1 ? "s" : ""}, {guests.rooms} Room{guests.rooms !== 1 ? "s" : ""}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-72" align="start">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Adults</span>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setGuests(g => ({ ...g, adults: Math.max(1, g.adults - 1) }))}
                    >
                      -
                    </Button>
                    <span className="w-8 text-center">{guests.adults}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setGuests(g => ({ ...g, adults: g.adults + 1 }))}
                    >
                      +
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Children</span>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setGuests(g => ({ ...g, children: Math.max(0, g.children - 1) }))}
                    >
                      -
                    </Button>
                    <span className="w-8 text-center">{guests.children}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setGuests(g => ({ ...g, children: g.children + 1 }))}
                    >
                      +
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm">Rooms</span>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setGuests(g => ({ ...g, rooms: Math.max(1, g.rooms - 1) }))}
                    >
                      -
                    </Button>
                    <span className="w-8 text-center">{guests.rooms}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setGuests(g => ({ ...g, rooms: g.rooms + 1 }))}
                    >
                      +
                    </Button>
                  </div>
                </div>
                
                <Button 
                  className="w-full" 
                  onClick={() => setGuestsOpen(false)}
                >
                  Apply
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {/* Book Button */}
          <Button 
            onClick={handleBooking}
            className="h-auto py-4 text-base font-medium bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
          >
            Check Availability
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground mt-4 text-center">
          Best rate guaranteed when you book directly
        </p>
      </div>
    </div>
  )
}
