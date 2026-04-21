"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Plus, Trash2, Loader2, Image, X, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"

interface GalleryImage {
  id: string
  title: string | null
  description: string | null
  url: string
  category: string | null
  alt_text: string | null
  is_featured: boolean
  is_published: boolean
}

const categories = [
  "All",
  "Rooms",
  "Dining",
  "Events",
  "Weddings",
  "Amenities",
  "Exterior",
  "Views",
]

export default function AdminGalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newImage, setNewImage] = useState({
    title: "",
    url: "",
    category: "Rooms",
    alt_text: "",
    description: "",
  })

  useEffect(() => {
    loadImages()
  }, [])

  const loadImages = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("gallery_images")
        .select("*")
        .order("display_order", { ascending: true })
      setImages(data || [])
    } catch (error) {
      console.error("Failed to load images:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddImage = async () => {
    if (!newImage.url) {
      toast.error("Please enter an image URL")
      return
    }

    setIsSaving(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.from("gallery_images").insert({
        title: newImage.title || null,
        url: newImage.url,
        category: newImage.category,
        alt_text: newImage.alt_text || newImage.title || null,
        description: newImage.description || null,
        is_published: true,
        display_order: images.length,
      })

      if (error) throw error

      toast.success("Image added successfully")
      setIsAddOpen(false)
      setNewImage({ title: "", url: "", category: "Rooms", alt_text: "", description: "" })
      loadImages()
    } catch (error) {
      toast.error("Failed to add image")
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteImage = async (id: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("gallery_images").delete().eq("id", id)

      if (error) throw error

      toast.success("Image deleted")
      setImages(images.filter((img) => img.id !== id))
    } catch (error) {
      toast.error("Failed to delete image")
      console.error(error)
    }
  }

  const toggleFeatured = async (id: string, currentValue: boolean) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("gallery_images")
        .update({ is_featured: !currentValue })
        .eq("id", id)

      if (error) throw error

      setImages(images.map((img) => 
        img.id === id ? { ...img, is_featured: !currentValue } : img
      ))
    } catch (error) {
      toast.error("Failed to update image")
      console.error(error)
    }
  }

  const filteredImages = selectedCategory === "All" 
    ? images 
    : images.filter((img) => img.category === selectedCategory)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Gallery</h1>
          <p className="text-muted-foreground">Manage your image gallery and lightboxes</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Image
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Image</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Image URL *</label>
                <Input
                  value={newImage.url}
                  onChange={(e) => setNewImage({ ...newImage, url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  value={newImage.title}
                  onChange={(e) => setNewImage({ ...newImage, title: e.target.value })}
                  placeholder="Image title"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select
                  value={newImage.category}
                  onChange={(e) => setNewImage({ ...newImage, category: e.target.value })}
                  className="w-full h-10 px-3 bg-background border border-input rounded-md text-sm"
                >
                  {categories.slice(1).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Alt Text</label>
                <Input
                  value={newImage.alt_text}
                  onChange={(e) => setNewImage({ ...newImage, alt_text: e.target.value })}
                  placeholder="Description for accessibility"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={newImage.description}
                  onChange={(e) => setNewImage({ ...newImage, description: e.target.value })}
                  placeholder="Optional description"
                  rows={2}
                />
              </div>

              {newImage.url && (
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  <img
                    src={newImage.url}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddImage} disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Add Image"
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === cat
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="text-center py-12 bg-card border border-border rounded-xl">
          <Image className="h-12 w-12 mx-auto text-muted-foreground" />
          <p className="mt-4 text-lg font-medium text-foreground">No images yet</p>
          <p className="text-muted-foreground">Add your first image to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredImages.map((image) => (
            <div
              key={image.id}
              className="group relative aspect-square bg-muted rounded-lg overflow-hidden"
            >
              <img
                src={image.url}
                alt={image.alt_text || image.title || "Gallery image"}
                className="w-full h-full object-cover"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={() => toggleFeatured(image.id, image.is_featured)}
                  className={`p-2 rounded-full transition-colors ${
                    image.is_featured 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-white/20 text-white hover:bg-white/30"
                  }`}
                  title={image.is_featured ? "Remove from featured" : "Add to featured"}
                >
                  <Star className={`h-4 w-4 ${image.is_featured ? "fill-current" : ""}`} />
                </button>
                <button
                  onClick={() => handleDeleteImage(image.id)}
                  className="p-2 rounded-full bg-white/20 text-white hover:bg-destructive hover:text-white transition-colors"
                  title="Delete image"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Featured Badge */}
              {image.is_featured && (
                <div className="absolute top-2 left-2 p-1 bg-primary rounded-full">
                  <Star className="h-3 w-3 text-primary-foreground fill-current" />
                </div>
              )}

              {/* Category Badge */}
              {image.category && (
                <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 backdrop-blur-sm rounded text-xs text-white">
                  {image.category}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
