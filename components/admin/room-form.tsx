"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Save, ArrowLeft, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import Link from "next/link"
import { toast } from "sonner"
import type { Room } from "@/lib/types/database"

interface RoomFormProps {
  room: Room | null
}

export function RoomForm({ room }: RoomFormProps) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: room?.name || "",
    slug: room?.slug || "",
    description: room?.description || "",
    short_description: room?.short_description || "",
    price_from: room?.price_from?.toString() || "",
    size_sqft: room?.size_sqft?.toString() || "",
    max_guests: room?.max_guests?.toString() || "2",
    bed_type: room?.bed_type || "",
    featured_image: room?.featured_image || "",
    is_featured: room?.is_featured || false,
    is_published: room?.is_published ?? true,
    display_order: room?.display_order?.toString() || "0",
  })
  const [amenities, setAmenities] = useState<string[]>(
    (room?.amenities as string[]) || []
  )
  const [newAmenity, setNewAmenity] = useState("")

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    setFormData({
      ...formData,
      name,
      slug: room ? formData.slug : generateSlug(name),
    })
  }

  const addAmenity = () => {
    if (newAmenity.trim() && !amenities.includes(newAmenity.trim())) {
      setAmenities([...amenities, newAmenity.trim()])
      setNewAmenity("")
    }
  }

  const removeAmenity = (index: number) => {
    setAmenities(amenities.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const supabase = createClient()
      
      const data = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description || null,
        short_description: formData.short_description || null,
        price_from: formData.price_from ? parseFloat(formData.price_from) : null,
        size_sqft: formData.size_sqft ? parseInt(formData.size_sqft) : null,
        max_guests: formData.max_guests ? parseInt(formData.max_guests) : 2,
        bed_type: formData.bed_type || null,
        featured_image: formData.featured_image || null,
        amenities: amenities,
        is_featured: formData.is_featured,
        is_published: formData.is_published,
        display_order: parseInt(formData.display_order) || 0,
        updated_at: new Date().toISOString(),
      }

      if (room) {
        const { error } = await supabase
          .from("rooms")
          .update(data)
          .eq("id", room.id)
        if (error) throw error
        toast.success("Room updated successfully")
      } else {
        const { error } = await supabase.from("rooms").insert(data)
        if (error) throw error
        toast.success("Room created successfully")
      }

      router.push("/admin/rooms")
      router.refresh()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save room"
      toast.error(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Info */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Basic Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Room Name *</label>
            <Input
              value={formData.name}
              onChange={handleNameChange}
              placeholder="e.g., Deluxe King Suite"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">URL Slug *</label>
            <Input
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="deluxe-king-suite"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Short Description</label>
          <Input
            value={formData.short_description}
            onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
            placeholder="A brief description for cards and listings"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Full Description</label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed description of the room..."
            rows={5}
          />
        </div>
      </div>

      {/* Details */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Room Details</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Price From ($)</label>
            <Input
              type="number"
              value={formData.price_from}
              onChange={(e) => setFormData({ ...formData, price_from: e.target.value })}
              placeholder="199"
              min="0"
              step="0.01"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Size (sq ft)</label>
            <Input
              type="number"
              value={formData.size_sqft}
              onChange={(e) => setFormData({ ...formData, size_sqft: e.target.value })}
              placeholder="450"
              min="0"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Max Guests</label>
            <Input
              type="number"
              value={formData.max_guests}
              onChange={(e) => setFormData({ ...formData, max_guests: e.target.value })}
              placeholder="2"
              min="1"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Bed Type</label>
            <Input
              value={formData.bed_type}
              onChange={(e) => setFormData({ ...formData, bed_type: e.target.value })}
              placeholder="King"
            />
          </div>
        </div>
      </div>

      {/* Amenities */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Amenities</h2>
        
        <div className="flex gap-2">
          <Input
            value={newAmenity}
            onChange={(e) => setNewAmenity(e.target.value)}
            placeholder="Add amenity (e.g., Free WiFi)"
            onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addAmenity())}
          />
          <Button type="button" variant="outline" onClick={addAmenity}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {amenities.map((amenity, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary text-sm rounded-full"
            >
              {amenity}
              <button
                type="button"
                onClick={() => removeAmenity(index)}
                className="hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {amenities.length === 0 && (
            <p className="text-sm text-muted-foreground">No amenities added yet</p>
          )}
        </div>
      </div>

      {/* Image */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Featured Image</h2>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Image URL</label>
          <Input
            value={formData.featured_image}
            onChange={(e) => setFormData({ ...formData, featured_image: e.target.value })}
            placeholder="https://example.com/image.jpg"
          />
          <p className="text-xs text-muted-foreground">
            Enter a URL for the room&apos;s featured image
          </p>
        </div>

        {formData.featured_image && (
          <div className="w-full max-w-md aspect-video bg-muted rounded-lg overflow-hidden">
            <img
              src={formData.featured_image}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Settings */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Settings</h2>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Published</p>
              <p className="text-sm text-muted-foreground">Make this room visible on the website</p>
            </div>
            <Switch
              checked={formData.is_published}
              onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Featured</p>
              <p className="text-sm text-muted-foreground">Highlight this room on the homepage</p>
            </div>
            <Switch
              checked={formData.is_featured}
              onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Display Order</label>
            <Input
              type="number"
              value={formData.display_order}
              onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
              placeholder="0"
              className="max-w-[120px]"
            />
            <p className="text-xs text-muted-foreground">Lower numbers appear first</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4">
        <Link href="/admin/rooms">
          <Button type="button" variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Rooms
          </Button>
        </Link>

        <Button type="submit" disabled={isSaving} className="gap-2">
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {room ? "Update Room" : "Create Room"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
