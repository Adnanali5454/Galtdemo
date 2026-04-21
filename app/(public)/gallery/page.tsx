"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import Image from "next/image"
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Camera,
  Grid3X3,
  LayoutGrid,
  Sparkles
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"
import { isVideoUrl } from "@/lib/media"
import { Play } from "lucide-react"

// Mock gallery data
const mockGallery = [
  { id: "1", url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&h=800&fit=crop", title: "Hotel Exterior", category: "Hotel", alt_text: "The Galt House Hotel exterior at sunset" },
  { id: "2", url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&h=800&fit=crop", title: "River View Suite", category: "Rooms", alt_text: "Luxurious river view suite" },
  { id: "3", url: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&h=800&fit=crop", title: "Rooftop Pool", category: "Amenities", alt_text: "Rooftop pool overlooking the city" },
  { id: "4", url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&h=800&fit=crop", title: "Fine Dining", category: "Dining", alt_text: "Elegant restaurant setting" },
  { id: "5", url: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&h=800&fit=crop", title: "Grand Ballroom", category: "Events", alt_text: "Wedding reception in grand ballroom" },
  { id: "6", url: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&h=800&fit=crop", title: "Lobby Lounge", category: "Hotel", alt_text: "Modern hotel lobby" },
  { id: "7", url: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&h=800&fit=crop", title: "Executive Suite", category: "Rooms", alt_text: "Executive suite bedroom" },
  { id: "8", url: "https://images.unsplash.com/photo-1544148103-0773bf10d330?w=1200&h=800&fit=crop", title: "RIVUE Restaurant", category: "Dining", alt_text: "RIVUE rooftop restaurant" },
  { id: "9", url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&h=800&fit=crop", title: "Fitness Center", category: "Amenities", alt_text: "State-of-the-art fitness center" },
  { id: "10", url: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&h=800&fit=crop", title: "Conference Room", category: "Events", alt_text: "Modern conference room setup" },
  { id: "11", url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&h=800&fit=crop", title: "Waterfront View", category: "Hotel", alt_text: "Ohio River waterfront view" },
  { id: "12", url: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=1200&h=800&fit=crop", title: "Deluxe King Room", category: "Rooms", alt_text: "Comfortable deluxe king room" },
  { id: "13", url: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=1200&h=800&fit=crop", title: "Wedding Setup", category: "Events", alt_text: "Romantic wedding ceremony setup" },
  { id: "14", url: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&h=800&fit=crop", title: "Pool Deck", category: "Amenities", alt_text: "Relaxing pool deck area" },
  { id: "15", url: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200&h=800&fit=crop", title: "Bar & Lounge", category: "Dining", alt_text: "Sophisticated bar and lounge" },
  { id: "16", url: "https://images.unsplash.com/photo-1496417263034-38ec4f0b665a?w=1200&h=800&fit=crop", title: "Sunset View", category: "Hotel", alt_text: "Stunning sunset from the hotel" },
]

const categories = ["All", "Hotel", "Rooms", "Dining", "Amenities", "Events"]

export default function GalleryPage() {
  const [images, setImages] = useState(mockGallery)
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "masonry">("masonry")
  
  useEffect(() => {
    async function fetchImages() {
      const supabase = createClient()
      const { data } = await supabase
        .from("gallery_images")
        .select("*")
        .eq("is_published", true)
        .order("display_order", { ascending: true })
      
      if (data && data.length > 0) {
        setImages(data)
      }
    }
    fetchImages()
  }, [])
  
  const filteredImages = selectedCategory === "All" 
    ? images 
    : images.filter(img => img.category === selectedCategory)
  
  const selectedImageData = images.find(img => img.id === selectedImage)
  const currentIndex = filteredImages.findIndex(img => img.id === selectedImage)
  
  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedImage(filteredImages[currentIndex - 1].id)
    }
  }
  
  const handleNext = () => {
    if (currentIndex < filteredImages.length - 1) {
      setSelectedImage(filteredImages[currentIndex + 1].id)
    }
  }
  
  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return
      if (e.key === "ArrowLeft") handlePrev()
      if (e.key === "ArrowRight") handleNext()
      if (e.key === "Escape") setSelectedImage(null)
    }
    
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedImage, currentIndex])

  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative py-32 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Camera className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">Photo Gallery</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-serif text-foreground mb-6 text-balance">
            Explore <span className="text-primary">The Galt House</span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Take a visual journey through our iconic waterfront hotel, from stunning river views 
            to elegant accommodations and world-class amenities.
          </p>
        </div>
      </section>

      {/* Filters & View Toggle */}
      <section className="px-4 pb-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Category Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
                    selectedCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
            
            {/* View Toggle */}
            <div className="flex items-center gap-2 p-1 bg-muted rounded-lg">
              <button
                onClick={() => setViewMode("masonry")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === "masonry" ? "bg-background shadow-sm" : "hover:bg-background/50"
                )}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  viewMode === "grid" ? "bg-background shadow-sm" : "hover:bg-background/50"
                )}
              >
                <Grid3X3 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="px-4 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            layout
            className={cn(
              viewMode === "masonry"
                ? "columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4"
                : "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            )}
          >
            <AnimatePresence>
              {filteredImages.map((image, index) => (
                <motion.div
                  key={image.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className={cn(
                    "group relative overflow-hidden rounded-xl cursor-pointer",
                    viewMode === "masonry" ? "break-inside-avoid" : "aspect-square"
                  )}
                  onClick={() => setSelectedImage(image.id)}
                >
                  {isVideoUrl(image.url) ? (
                    <>
                      <video
                        src={image.url}
                        className={cn(
                          "w-full object-cover transition-transform duration-500 group-hover:scale-110",
                          viewMode === "grid" ? "h-full aspect-square" : "aspect-[4/3]"
                        )}
                        muted
                        playsInline
                        preload="metadata"
                      />
                      <div className="absolute top-3 left-3 w-10 h-10 rounded-full bg-black/60 flex items-center justify-center pointer-events-none">
                        <Play className="h-4 w-4 text-white fill-white" />
                      </div>
                    </>
                  ) : (
                    <Image
                      src={image.url}
                      alt={image.alt_text || image.title || "Gallery image"}
                      width={600}
                      height={viewMode === "masonry" ? (index % 3 === 0 ? 800 : index % 2 === 0 ? 500 : 600) : 600}
                      className={cn(
                        "w-full object-cover transition-transform duration-500 group-hover:scale-110",
                        viewMode === "grid" && "h-full"
                      )}
                    />
                  )}

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Info */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="text-foreground font-medium">{image.title}</h3>
                    <p className="text-sm text-muted-foreground">{image.category}</p>
                  </div>
                  
                  {/* Category Badge */}
                  <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium text-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {image.category}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && selectedImageData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl flex items-center justify-center"
            onClick={() => setSelectedImage(null)}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-muted hover:bg-muted/80 transition-colors z-50"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Navigation */}
            {currentIndex > 0 && (
              <button
                onClick={(e) => { e.stopPropagation(); handlePrev() }}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-muted hover:bg-muted/80 transition-colors z-50"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            
            {currentIndex < filteredImages.length - 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); handleNext() }}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-muted hover:bg-muted/80 transition-colors z-50"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
            
            {/* Image */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-5xl max-h-[80vh] mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              {isVideoUrl(selectedImageData.url) ? (
                <video
                  src={selectedImageData.url}
                  className="w-auto h-auto max-w-full max-h-[80vh] object-contain rounded-lg"
                  controls
                  autoPlay
                  playsInline
                />
              ) : (
                <Image
                  src={selectedImageData.url}
                  alt={selectedImageData.alt_text || selectedImageData.title || "Gallery image"}
                  width={1200}
                  height={800}
                  className="w-auto h-auto max-w-full max-h-[80vh] object-contain rounded-lg"
                />
              )}
              
              {/* Caption */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background to-transparent rounded-b-lg">
                <h3 className="text-xl font-serif text-foreground">{selectedImageData.title}</h3>
                <p className="text-sm text-muted-foreground">{selectedImageData.category}</p>
              </div>
            </motion.div>
            
            {/* Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-muted text-sm font-medium">
              {currentIndex + 1} / {filteredImages.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
