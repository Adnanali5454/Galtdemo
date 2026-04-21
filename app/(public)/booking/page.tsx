"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { 
  Calendar, 
  Users, 
  ChevronRight, 
  ChevronLeft,
  Check,
  CreditCard,
  Building2,
  Bed,
  Info,
  Sparkles,
  Shield
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// Mock room data
const mockRooms = [
  {
    id: "1",
    name: "Deluxe King Room",
    price: 189,
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&h=600&fit=crop",
    size: "350 sq ft",
    beds: "1 King Bed",
    maxGuests: 2,
    amenities: ["City View", "Free WiFi", "Work Desk", "Coffee Maker"],
  },
  {
    id: "2",
    name: "River View Suite",
    price: 279,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&h=600&fit=crop",
    size: "500 sq ft",
    beds: "1 King Bed",
    maxGuests: 2,
    amenities: ["River View", "Living Area", "Mini Bar", "Balcony"],
  },
  {
    id: "3",
    name: "Family Suite",
    price: 329,
    image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&h=600&fit=crop",
    size: "650 sq ft",
    beds: "2 Queen Beds",
    maxGuests: 4,
    amenities: ["Connecting Rooms", "Kitchenette", "Kids Welcome", "Game Console"],
  },
  {
    id: "4",
    name: "Presidential Suite",
    price: 599,
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=600&fit=crop",
    size: "1200 sq ft",
    beds: "1 King Bed + Sofa Bed",
    maxGuests: 4,
    amenities: ["Panoramic View", "Jacuzzi", "Butler Service", "Private Dining"],
  },
]

type BookingStep = "dates" | "rooms" | "guest" | "payment" | "confirmation"

function BookingContent() {
  const searchParams = useSearchParams()
  const offerCode = searchParams.get("offer")
  
  const [step, setStep] = useState<BookingStep>("dates")
  const [bookingData, setBookingData] = useState({
    checkIn: "",
    checkOut: "",
    adults: 2,
    children: 0,
    selectedRoom: null as typeof mockRooms[0] | null,
    guestInfo: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      specialRequests: "",
    },
    promoCode: offerCode || "",
  })
  
  const [isLoading, setIsLoading] = useState(false)
  
  const steps: { id: BookingStep; label: string; icon: React.ElementType }[] = [
    { id: "dates", label: "Dates", icon: Calendar },
    { id: "rooms", label: "Room", icon: Bed },
    { id: "guest", label: "Guest Info", icon: Users },
    { id: "payment", label: "Payment", icon: CreditCard },
    { id: "confirmation", label: "Confirmed", icon: Check },
  ]
  
  const currentStepIndex = steps.findIndex(s => s.id === step)
  
  const calculateNights = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return 0
    const start = new Date(bookingData.checkIn)
    const end = new Date(bookingData.checkOut)
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  }
  
  const nights = calculateNights()
  const roomTotal = bookingData.selectedRoom ? bookingData.selectedRoom.price * nights : 0
  const taxes = roomTotal * 0.11
  const total = roomTotal + taxes
  
  const handleNext = () => {
    const nextIndex = currentStepIndex + 1
    if (nextIndex < steps.length) {
      setStep(steps[nextIndex].id)
    }
  }
  
  const handleBack = () => {
    const prevIndex = currentStepIndex - 1
    if (prevIndex >= 0) {
      setStep(steps[prevIndex].id)
    }
  }
  
  const handleSubmit = async () => {
    setIsLoading(true)
    // Simulate API call to Synexis
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsLoading(false)
    setStep("confirmation")
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative py-20 px-4 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Building2 className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">Book Your Stay</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-serif text-foreground mb-4">
            Reserve Your <span className="text-primary">Experience</span>
          </h1>
          
          <p className="text-muted-foreground max-w-xl mx-auto">
            Complete your booking in just a few simple steps
          </p>
        </div>
      </section>

      {/* Progress Steps */}
      <section className="px-4 pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between relative">
            {/* Progress Line */}
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-border">
              <div 
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
              />
            </div>
            
            {steps.map((s, index) => {
              const Icon = s.icon
              const isCompleted = index < currentStepIndex
              const isCurrent = index === currentStepIndex
              
              return (
                <div
                  key={s.id}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                      isCompleted
                        ? "bg-primary text-primary-foreground"
                        : isCurrent
                        ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={cn(
                      "mt-2 text-sm font-medium hidden md:block",
                      isCurrent ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {s.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-4 pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form Area */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                {/* Step 1: Dates */}
                {step === "dates" && (
                  <motion.div
                    key="dates"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-card rounded-2xl border border-border/50 p-8"
                  >
                    <h2 className="text-2xl font-serif text-foreground mb-6">Select Your Dates</h2>
                    
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Check-in Date</label>
                        <input
                          type="date"
                          value={bookingData.checkIn}
                          onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                          min={new Date().toISOString().split("T")[0]}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Check-out Date</label>
                        <input
                          type="date"
                          value={bookingData.checkOut}
                          onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                          min={bookingData.checkIn || new Date().toISOString().split("T")[0]}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6 mb-8">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Adults</label>
                        <select
                          value={bookingData.adults}
                          onChange={(e) => setBookingData({ ...bookingData, adults: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                          {[1, 2, 3, 4, 5, 6].map(n => (
                            <option key={n} value={n}>{n} Adult{n > 1 ? "s" : ""}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Children</label>
                        <select
                          value={bookingData.children}
                          onChange={(e) => setBookingData({ ...bookingData, children: parseInt(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                          {[0, 1, 2, 3, 4].map(n => (
                            <option key={n} value={n}>{n} Child{n !== 1 ? "ren" : ""}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    
                    {bookingData.promoCode && (
                      <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 mb-6">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-primary" />
                          <span className="font-medium text-foreground">Promo Code Applied:</span>
                          <span className="font-mono text-primary">{bookingData.promoCode}</span>
                        </div>
                      </div>
                    )}
                    
                    <Button
                      onClick={handleNext}
                      disabled={!bookingData.checkIn || !bookingData.checkOut}
                      className="w-full py-6 rounded-xl"
                    >
                      Continue to Rooms
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </motion.div>
                )}

                {/* Step 2: Room Selection */}
                {step === "rooms" && (
                  <motion.div
                    key="rooms"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-serif text-foreground">Select Your Room</h2>
                      <button onClick={handleBack} className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                        <ChevronLeft className="w-4 h-4" />
                        Back
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      {mockRooms.map((room) => (
                        <div
                          key={room.id}
                          onClick={() => setBookingData({ ...bookingData, selectedRoom: room })}
                          className={cn(
                            "flex flex-col md:flex-row gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-300",
                            bookingData.selectedRoom?.id === room.id
                              ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                              : "border-border/50 bg-card hover:border-primary/30"
                          )}
                        >
                          <div className="w-full md:w-48 h-32 relative rounded-xl overflow-hidden flex-shrink-0">
                            <Image
                              src={room.image}
                              alt={room.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-lg font-semibold text-foreground">{room.name}</h3>
                                <p className="text-sm text-muted-foreground">{room.size} · {room.beds}</p>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-serif text-primary">${room.price}</div>
                                <div className="text-xs text-muted-foreground">per night</div>
                              </div>
                            </div>
                            
                            <div className="flex flex-wrap gap-2 mt-3">
                              {room.amenities.map((amenity) => (
                                <span
                                  key={amenity}
                                  className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground"
                                >
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          {bookingData.selectedRoom?.id === room.id && (
                            <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                              <Check className="w-4 h-4 text-primary-foreground" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    <Button
                      onClick={handleNext}
                      disabled={!bookingData.selectedRoom}
                      className="w-full py-6 rounded-xl"
                    >
                      Continue to Guest Info
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </motion.div>
                )}

                {/* Step 3: Guest Info */}
                {step === "guest" && (
                  <motion.div
                    key="guest"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-card rounded-2xl border border-border/50 p-8"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-serif text-foreground">Guest Information</h2>
                      <button onClick={handleBack} className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                        <ChevronLeft className="w-4 h-4" />
                        Back
                      </button>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">First Name</label>
                        <input
                          type="text"
                          value={bookingData.guestInfo.firstName}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, firstName: e.target.value }
                          })}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="John"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Last Name</label>
                        <input
                          type="text"
                          value={bookingData.guestInfo.lastName}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, lastName: e.target.value }
                          })}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                        <input
                          type="email"
                          value={bookingData.guestInfo.email}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, email: e.target.value }
                          })}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="john@example.com"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
                        <input
                          type="tel"
                          value={bookingData.guestInfo.phone}
                          onChange={(e) => setBookingData({
                            ...bookingData,
                            guestInfo: { ...bookingData.guestInfo, phone: e.target.value }
                          })}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                    </div>
                    
                    <div className="mb-8">
                      <label className="block text-sm font-medium text-foreground mb-2">Special Requests</label>
                      <textarea
                        value={bookingData.guestInfo.specialRequests}
                        onChange={(e) => setBookingData({
                          ...bookingData,
                          guestInfo: { ...bookingData.guestInfo, specialRequests: e.target.value }
                        })}
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                        placeholder="Any special requests or preferences..."
                      />
                    </div>
                    
                    <Button
                      onClick={handleNext}
                      disabled={!bookingData.guestInfo.firstName || !bookingData.guestInfo.lastName || !bookingData.guestInfo.email}
                      className="w-full py-6 rounded-xl"
                    >
                      Continue to Payment
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </motion.div>
                )}

                {/* Step 4: Payment */}
                {step === "payment" && (
                  <motion.div
                    key="payment"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-card rounded-2xl border border-border/50 p-8"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-serif text-foreground">Payment Details</h2>
                      <button onClick={handleBack} className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                        <ChevronLeft className="w-4 h-4" />
                        Back
                      </button>
                    </div>
                    
                    {/* Synexis Integration Placeholder */}
                    <div className="p-6 rounded-xl bg-muted/50 border border-dashed border-border mb-6">
                      <div className="flex items-start gap-4">
                        <Info className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-medium text-foreground mb-2">Synexis Booking Integration</h3>
                          <p className="text-sm text-muted-foreground">
                            This is a placeholder for the Synexis booking engine integration. 
                            In production, the Synexis payment form will be embedded here to securely 
                            process credit card payments and complete the reservation.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Mock Payment Form */}
                    <div className="space-y-6 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Card Number</label>
                        <input
                          type="text"
                          placeholder="4242 4242 4242 4242"
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">Expiry</label>
                          <input
                            type="text"
                            placeholder="MM/YY"
                            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">CVC</label>
                          <input
                            type="text"
                            placeholder="123"
                            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                      <Shield className="w-4 h-4" />
                      <span>Your payment information is secure and encrypted</span>
                    </div>
                    
                    <Button
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="w-full py-6 rounded-xl"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Complete Booking - ${total.toFixed(2)}
                          <ChevronRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                    </Button>
                  </motion.div>
                )}

                {/* Step 5: Confirmation */}
                {step === "confirmation" && (
                  <motion.div
                    key="confirmation"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-card rounded-2xl border border-border/50 p-8 text-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                      <Check className="w-10 h-10 text-green-500" />
                    </div>
                    
                    <h2 className="text-3xl font-serif text-foreground mb-4">Booking Confirmed!</h2>
                    <p className="text-muted-foreground mb-8">
                      Thank you for choosing The Galt House. A confirmation email has been sent to {bookingData.guestInfo.email}
                    </p>
                    
                    <div className="bg-muted/50 rounded-xl p-6 mb-8 text-left">
                      <h3 className="font-medium text-foreground mb-4">Reservation Details</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Confirmation #</span>
                          <span className="font-mono text-foreground">GH-{Date.now().toString().slice(-8)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Room</span>
                          <span className="text-foreground">{bookingData.selectedRoom?.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Check-in</span>
                          <span className="text-foreground">{bookingData.checkIn}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Check-out</span>
                          <span className="text-foreground">{bookingData.checkOut}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Guests</span>
                          <span className="text-foreground">{bookingData.adults} Adults, {bookingData.children} Children</span>
                        </div>
                      </div>
                    </div>
                    
                    <Link
                      href="/"
                      className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
                    >
                      Return to Homepage
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Booking Summary Sidebar */}
            {step !== "confirmation" && (
              <div className="lg:col-span-1">
                <div className="bg-card rounded-2xl border border-border/50 p-6 sticky top-24">
                  <h3 className="text-lg font-serif text-foreground mb-4">Booking Summary</h3>
                  
                  {bookingData.selectedRoom && (
                    <div className="mb-4">
                      <div className="aspect-video relative rounded-xl overflow-hidden mb-3">
                        <Image
                          src={bookingData.selectedRoom.image}
                          alt={bookingData.selectedRoom.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <h4 className="font-medium text-foreground">{bookingData.selectedRoom.name}</h4>
                      <p className="text-sm text-muted-foreground">{bookingData.selectedRoom.beds}</p>
                    </div>
                  )}
                  
                  {bookingData.checkIn && bookingData.checkOut && (
                    <div className="py-4 border-t border-border space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Check-in</span>
                        <span className="text-foreground">{new Date(bookingData.checkIn).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Check-out</span>
                        <span className="text-foreground">{new Date(bookingData.checkOut).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Nights</span>
                        <span className="text-foreground">{nights}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Guests</span>
                        <span className="text-foreground">{bookingData.adults + bookingData.children}</span>
                      </div>
                    </div>
                  )}
                  
                  {bookingData.selectedRoom && nights > 0 && (
                    <div className="py-4 border-t border-border space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">${bookingData.selectedRoom.price} x {nights} nights</span>
                        <span className="text-foreground">${roomTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Taxes & Fees</span>
                        <span className="text-foreground">${taxes.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium text-base pt-2 border-t border-border">
                        <span className="text-foreground">Total</span>
                        <span className="text-primary">${total.toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                  
                  {bookingData.promoCode && (
                    <div className="mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <div className="flex items-center gap-2 text-sm">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-primary font-medium">{bookingData.promoCode}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <BookingContent />
    </Suspense>
  )
}
