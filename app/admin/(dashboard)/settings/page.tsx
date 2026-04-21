"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

interface SiteSettings {
  hotel_name: string
  tagline: string
  description: string
  address: string
  city: string
  state: string
  zip: string
  phone: string
  email: string
  booking_url: string
  synexis_property_id: string
  facebook_url: string
  instagram_url: string
  twitter_url: string
  linkedin_url: string
  youtube_url: string
  logo_url: string
  favicon_url: string
  og_image_url: string
}

const defaultSettings: SiteSettings = {
  hotel_name: "The Galt House",
  tagline: "Louisville's Only Waterfront Hotel",
  description: "Experience legendary Louisville hospitality at The Galt House, Kentucky's largest hotel with stunning Ohio River views.",
  address: "140 N. Fourth Street",
  city: "Louisville",
  state: "KY",
  zip: "40202",
  phone: "(502) 589-5200",
  email: "info@galthouse.com",
  booking_url: "",
  synexis_property_id: "",
  facebook_url: "",
  instagram_url: "",
  twitter_url: "",
  linkedin_url: "",
  youtube_url: "",
  logo_url: "",
  favicon_url: "",
  og_image_url: "",
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("site_settings")
        .select("key, value")

      if (data) {
        const loadedSettings = { ...defaultSettings }
        data.forEach((item) => {
          if (item.key in loadedSettings) {
            (loadedSettings as Record<string, unknown>)[item.key] = item.value
          }
        })
        setSettings(loadedSettings)
      }
    } catch (error) {
      console.error("Failed to load settings:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const supabase = createClient()
      
      // Upsert each setting
      for (const [key, value] of Object.entries(settings)) {
        const { error } = await supabase
          .from("site_settings")
          .upsert(
            { key, value, updated_at: new Date().toISOString() },
            { onConflict: "key" }
          )
        if (error) throw error
      }

      toast.success("Settings saved successfully")
    } catch (error) {
      toast.error("Failed to save settings")
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Site Settings</h1>
          <p className="text-muted-foreground">Configure your website settings and branding</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* General Info */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">General Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Hotel Name</label>
            <Input
              value={settings.hotel_name}
              onChange={(e) => setSettings({ ...settings, hotel_name: e.target.value })}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Tagline</label>
            <Input
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Description</label>
          <Textarea
            value={settings.description}
            onChange={(e) => setSettings({ ...settings, description: e.target.value })}
            rows={3}
          />
        </div>
      </div>

      {/* Contact Info */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Contact Information</h2>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Address</label>
          <Input
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">City</label>
            <Input
              value={settings.city}
              onChange={(e) => setSettings({ ...settings, city: e.target.value })}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">State</label>
            <Input
              value={settings.state}
              onChange={(e) => setSettings({ ...settings, state: e.target.value })}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">ZIP Code</label>
            <Input
              value={settings.zip}
              onChange={(e) => setSettings({ ...settings, zip: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Phone</label>
            <Input
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Email</label>
            <Input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Booking Integration */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Booking Integration</h2>
        <p className="text-sm text-muted-foreground">Configure your Synexis booking system integration</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Booking URL</label>
            <Input
              value={settings.booking_url}
              onChange={(e) => setSettings({ ...settings, booking_url: e.target.value })}
              placeholder="https://booking.synexis.com/..."
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Synexis Property ID</label>
            <Input
              value={settings.synexis_property_id}
              onChange={(e) => setSettings({ ...settings, synexis_property_id: e.target.value })}
              placeholder="PROP-12345"
            />
          </div>
        </div>
      </div>

      {/* Social Media */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Social Media</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Facebook</label>
            <Input
              value={settings.facebook_url}
              onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
              placeholder="https://facebook.com/..."
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Instagram</label>
            <Input
              value={settings.instagram_url}
              onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
              placeholder="https://instagram.com/..."
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Twitter / X</label>
            <Input
              value={settings.twitter_url}
              onChange={(e) => setSettings({ ...settings, twitter_url: e.target.value })}
              placeholder="https://twitter.com/..."
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">LinkedIn</label>
            <Input
              value={settings.linkedin_url}
              onChange={(e) => setSettings({ ...settings, linkedin_url: e.target.value })}
              placeholder="https://linkedin.com/company/..."
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">YouTube</label>
            <Input
              value={settings.youtube_url}
              onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
              placeholder="https://youtube.com/..."
            />
          </div>
        </div>
      </div>

      {/* Branding */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="text-lg font-semibold text-foreground">Branding</h2>
        
        <div className="grid grid-cols-1 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Logo URL</label>
            <Input
              value={settings.logo_url}
              onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
              placeholder="https://example.com/logo.png"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Favicon URL</label>
            <Input
              value={settings.favicon_url}
              onChange={(e) => setSettings({ ...settings, favicon_url: e.target.value })}
              placeholder="https://example.com/favicon.ico"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Open Graph Image URL</label>
            <Input
              value={settings.og_image_url}
              onChange={(e) => setSettings({ ...settings, og_image_url: e.target.value })}
              placeholder="https://example.com/og-image.jpg"
            />
            <p className="text-xs text-muted-foreground">
              Image displayed when sharing on social media (recommended: 1200x630px)
            </p>
          </div>
        </div>
      </div>

      {/* Save Button at Bottom */}
      <div className="flex justify-end pt-4">
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save All Changes
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
