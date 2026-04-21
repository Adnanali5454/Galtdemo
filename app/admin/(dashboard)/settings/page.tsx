"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  Loader2,
  Save,
  Paintbrush,
  Type,
  Building2,
  Phone,
  Share2,
  CreditCard,
  Palette,
  Sparkles,
  Search,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ImageUpload } from "@/components/admin/image-upload"
import { toast } from "sonner"

// All settings keys this page manages. Keys mirror site_settings rows.
// Values are stored as JSONB (strings/numbers in our case).
type Settings = {
  // General
  hotel_name: string
  tagline: string
  property_description: string
  room_count: string
  // Address
  address_line1: string
  address_city: string
  address_state: string
  address_zip: string
  map_url: string
  // Contact
  phone: string
  email: string
  // Booking
  booking_url: string
  synexis_chain_id: string
  synexis_hotel_id: string
  gift_cards_url: string
  // Social
  social_facebook: string
  social_instagram: string
  social_twitter: string
  social_youtube: string
  social_pinterest: string
  // Branding
  logo_url: string
  favicon_url: string
  og_image_url: string
  // Homepage hero
  home_hero_image: string
  home_hero_video: string
  // Theme — color overrides (empty = use default)
  theme_primary: string
  theme_secondary: string
  theme_background: string
  theme_foreground: string
  theme_accent: string
  theme_gold: string
  theme_navy: string
  theme_cream: string
  // Typography
  theme_font_sans: string
  theme_font_serif: string
  theme_radius: string
  // SEO
  seo_site_url: string
  seo_default_title: string
  seo_default_description: string
  seo_default_og_image: string
  seo_twitter_handle: string
  seo_google_analytics_id: string
  seo_google_tag_manager_id: string
  seo_google_site_verification: string
  seo_bing_site_verification: string
  seo_robots_directive: string
  // AI
  ai_enabled: string
  ai_model: string
  ai_system_prompt: string
  ai_welcome_message: string
  ai_base_url: string
  ai_api_key_env: string
}

const DEFAULTS: Settings = {
  hotel_name: "",
  tagline: "",
  property_description: "",
  room_count: "",
  address_line1: "",
  address_city: "",
  address_state: "",
  address_zip: "",
  map_url: "",
  phone: "",
  email: "",
  booking_url: "",
  synexis_chain_id: "",
  synexis_hotel_id: "",
  gift_cards_url: "",
  social_facebook: "",
  social_instagram: "",
  social_twitter: "",
  social_youtube: "",
  social_pinterest: "",
  logo_url: "",
  favicon_url: "",
  og_image_url: "",
  home_hero_image: "",
  home_hero_video: "",
  theme_primary: "",
  theme_secondary: "",
  theme_background: "",
  theme_foreground: "",
  theme_accent: "",
  theme_gold: "",
  theme_navy: "",
  theme_cream: "",
  theme_font_sans: "",
  theme_font_serif: "",
  theme_radius: "",
  seo_site_url: "",
  seo_default_title: "",
  seo_default_description: "",
  seo_default_og_image: "",
  seo_twitter_handle: "",
  seo_google_analytics_id: "",
  seo_google_tag_manager_id: "",
  seo_google_site_verification: "",
  seo_bing_site_verification: "",
  seo_robots_directive: "all",
  ai_enabled: "true",
  ai_model: "openai/gpt-4o-mini",
  ai_system_prompt: "",
  ai_welcome_message: "",
  ai_base_url: "",
  ai_api_key_env: "",
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        const supabase = createClient()
        const { data } = await supabase.from("site_settings").select("key, value")
        if (data) {
          const merged = { ...DEFAULTS }
          for (const row of data) {
            if (row.key in merged) {
              const v = row.value
              merged[row.key as keyof Settings] =
                v == null ? "" : typeof v === "string" ? v : String(v)
            }
          }
          setSettings(merged)
        }
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  async function save() {
    setSaving(true)
    try {
      const supabase = createClient()
      // Split into: non-empty values (upsert) + empty values (delete).
      // Blank fields should NOT persist — keeping the row around would
      // force "" into the theme/metadata helpers that check for truthiness.
      const toUpsert: { key: string; value: string; updated_at: string }[] = []
      const toDelete: string[] = []
      for (const [key, value] of Object.entries(settings)) {
        const v = typeof value === "string" ? value.trim() : value
        if (v === "" || v === null || v === undefined) {
          toDelete.push(key)
        } else {
          toUpsert.push({ key, value: v as string, updated_at: new Date().toISOString() })
        }
      }

      if (toUpsert.length) {
        const { error } = await supabase
          .from("site_settings")
          .upsert(toUpsert, { onConflict: "key" })
        if (error) throw error
      }
      if (toDelete.length) {
        const { error } = await supabase.from("site_settings").delete().in("key", toDelete)
        if (error) throw error
      }
      toast.success("Settings saved — refresh the public site to see changes.")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save"
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between sticky top-0 z-20 bg-background/95 backdrop-blur py-2">
        <div>
          <h1 className="text-2xl font-serif text-foreground">Site Settings</h1>
          <p className="text-muted-foreground">Global site configuration, branding, and theme.</p>
        </div>
        <Button onClick={save} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving…" : "Save all"}
        </Button>
      </div>

      <Section title="General" icon={Building2}>
        <Row>
          <Labeled label="Hotel name">
            <Input value={settings.hotel_name} onChange={(e) => update("hotel_name", e.target.value)} />
          </Labeled>
          <Labeled label="Tagline">
            <Input value={settings.tagline} onChange={(e) => update("tagline", e.target.value)} />
          </Labeled>
        </Row>
        <Labeled label="Property description (SEO + hero)">
          <Textarea
            rows={3}
            value={settings.property_description}
            onChange={(e) => update("property_description", e.target.value)}
          />
        </Labeled>
        <Labeled label="Room count" hint="Displayed on the homepage stats bar.">
          <Input
            type="number"
            value={settings.room_count}
            onChange={(e) => update("room_count", e.target.value)}
          />
        </Labeled>
      </Section>

      <Section title="Contact & Address" icon={Phone}>
        <Labeled label="Street address">
          <Input value={settings.address_line1} onChange={(e) => update("address_line1", e.target.value)} />
        </Labeled>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Labeled label="City">
            <Input value={settings.address_city} onChange={(e) => update("address_city", e.target.value)} />
          </Labeled>
          <Labeled label="State">
            <Input value={settings.address_state} onChange={(e) => update("address_state", e.target.value)} />
          </Labeled>
          <Labeled label="ZIP">
            <Input value={settings.address_zip} onChange={(e) => update("address_zip", e.target.value)} />
          </Labeled>
        </div>
        <Row>
          <Labeled label="Phone">
            <Input value={settings.phone} onChange={(e) => update("phone", e.target.value)} />
          </Labeled>
          <Labeled label="Email">
            <Input
              type="email"
              value={settings.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </Labeled>
        </Row>
        <Labeled label="Map URL" hint="Google Maps or custom map link.">
          <Input value={settings.map_url} onChange={(e) => update("map_url", e.target.value)} />
        </Labeled>
      </Section>

      <Section title="Booking & Commerce" icon={CreditCard}>
        <Labeled label="Booking URL (Synxis)">
          <Input value={settings.booking_url} onChange={(e) => update("booking_url", e.target.value)} />
        </Labeled>
        <Row>
          <Labeled label="Synxis chain ID">
            <Input
              value={settings.synexis_chain_id}
              onChange={(e) => update("synexis_chain_id", e.target.value)}
            />
          </Labeled>
          <Labeled label="Synxis hotel ID">
            <Input
              value={settings.synexis_hotel_id}
              onChange={(e) => update("synexis_hotel_id", e.target.value)}
            />
          </Labeled>
        </Row>
        <Labeled label="Gift cards URL">
          <Input
            value={settings.gift_cards_url}
            onChange={(e) => update("gift_cards_url", e.target.value)}
          />
        </Labeled>
      </Section>

      <Section title="Social media" icon={Share2}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Labeled label="Facebook">
            <Input value={settings.social_facebook} onChange={(e) => update("social_facebook", e.target.value)} />
          </Labeled>
          <Labeled label="Instagram">
            <Input value={settings.social_instagram} onChange={(e) => update("social_instagram", e.target.value)} />
          </Labeled>
          <Labeled label="Twitter / X">
            <Input value={settings.social_twitter} onChange={(e) => update("social_twitter", e.target.value)} />
          </Labeled>
          <Labeled label="YouTube">
            <Input value={settings.social_youtube} onChange={(e) => update("social_youtube", e.target.value)} />
          </Labeled>
          <Labeled label="Pinterest">
            <Input value={settings.social_pinterest} onChange={(e) => update("social_pinterest", e.target.value)} />
          </Labeled>
        </div>
      </Section>

      <Section title="Branding" icon={Paintbrush}>
        <Labeled label="Logo">
          <ImageUpload value={settings.logo_url} onChange={(v) => update("logo_url", v)} />
        </Labeled>
        <Labeled label="Favicon" hint="ICO or PNG. Used as the browser tab icon.">
          <ImageUpload value={settings.favicon_url} onChange={(v) => update("favicon_url", v)} />
        </Labeled>
        <Labeled label="Open Graph image" hint="1200×630 recommended. Used on social shares.">
          <ImageUpload value={settings.og_image_url} onChange={(v) => update("og_image_url", v)} />
        </Labeled>
      </Section>

      <Section title="Homepage hero" icon={Paintbrush}>
        <Labeled label="Hero image" hint="Shown as a static background — also used as the video poster while loading.">
          <ImageUpload value={settings.home_hero_image} onChange={(v) => update("home_hero_image", v)} />
        </Labeled>
        <Labeled
          label="Hero video (optional)"
          hint="Takes priority over the image. Autoplays muted + loops. Upload MP4/WebM or paste a YouTube/Vimeo URL."
        >
          <ImageUpload
            value={settings.home_hero_video}
            onChange={(v) => update("home_hero_video", v)}
            accept="video/*"
          />
        </Labeled>
      </Section>

      <Section title="Theme colors" icon={Palette}>
        <p className="text-xs text-muted-foreground">
          Leave a field blank to use the default. Changes apply immediately on save.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ColorField label="Primary" value={settings.theme_primary} onChange={(v) => update("theme_primary", v)} defaultHex="#C9A961" />
          <ColorField label="Secondary" value={settings.theme_secondary} onChange={(v) => update("theme_secondary", v)} defaultHex="#1A1F2E" />
          <ColorField label="Background" value={settings.theme_background} onChange={(v) => update("theme_background", v)} defaultHex="#FFFFFF" />
          <ColorField label="Foreground" value={settings.theme_foreground} onChange={(v) => update("theme_foreground", v)} defaultHex="#1A1F2E" />
          <ColorField label="Accent" value={settings.theme_accent} onChange={(v) => update("theme_accent", v)} defaultHex="#F5F0E6" />
          <ColorField label="Gold" value={settings.theme_gold} onChange={(v) => update("theme_gold", v)} defaultHex="#C9A961" />
          <ColorField label="Navy" value={settings.theme_navy} onChange={(v) => update("theme_navy", v)} defaultHex="#1A1F2E" />
          <ColorField label="Cream" value={settings.theme_cream} onChange={(v) => update("theme_cream", v)} defaultHex="#FAF8F5" />
        </div>
      </Section>

      <Section title="Typography" icon={Type}>
        <Row>
          <Labeled label="Body font (sans-serif)" hint="Google Fonts name, e.g. Inter, Lato, DM Sans.">
            <Input
              value={settings.theme_font_sans}
              onChange={(e) => update("theme_font_sans", e.target.value)}
              placeholder="Inter"
            />
          </Labeled>
          <Labeled label="Heading font (serif)" hint="Google Fonts name, e.g. Playfair Display, Cormorant, Lora.">
            <Input
              value={settings.theme_font_serif}
              onChange={(e) => update("theme_font_serif", e.target.value)}
              placeholder="Playfair Display"
            />
          </Labeled>
        </Row>
        <Labeled label="Border radius (rem)" hint="Controls rounded corners globally. Default 0.5.">
          <Input
            type="number"
            step="0.125"
            value={settings.theme_radius}
            onChange={(e) => update("theme_radius", e.target.value)}
            placeholder="0.5"
          />
        </Labeled>
      </Section>

      <Section title="SEO" icon={Search}>
        <Labeled
          label="Site URL"
          hint="Full public URL like https://galthouse.com — used for canonical tags, OG URLs, and sitemap.xml."
        >
          <Input
            value={settings.seo_site_url}
            onChange={(e) => update("seo_site_url", e.target.value)}
            placeholder="https://galthouse.com"
          />
        </Labeled>
        <Row>
          <Labeled
            label="Default page title"
            hint="Used when a page/row doesn't override. Falls back to hotel name + tagline."
          >
            <Input
              value={settings.seo_default_title}
              onChange={(e) => update("seo_default_title", e.target.value)}
            />
          </Labeled>
          <Labeled
            label="Twitter / X handle"
            hint="Include the @. Used in twitter:site card meta."
          >
            <Input
              value={settings.seo_twitter_handle}
              onChange={(e) => update("seo_twitter_handle", e.target.value)}
              placeholder="@thegalthouse"
            />
          </Labeled>
        </Row>
        <Labeled
          label="Default meta description"
          hint="Shown on search result snippets. 150–160 chars ideal."
        >
          <Textarea
            rows={3}
            value={settings.seo_default_description}
            onChange={(e) => update("seo_default_description", e.target.value)}
          />
        </Labeled>
        <Labeled
          label="Default social-card image"
          hint="1200×630. Shown on Facebook / Twitter / LinkedIn shares when a page has no override."
        >
          <ImageUpload
            value={settings.seo_default_og_image}
            onChange={(v) => update("seo_default_og_image", v)}
          />
        </Labeled>
        <Row>
          <Labeled
            label="Google Analytics 4 ID"
            hint="Starts with G-… Injected site-wide."
          >
            <Input
              value={settings.seo_google_analytics_id}
              onChange={(e) => update("seo_google_analytics_id", e.target.value)}
              placeholder="G-XXXXXXXXXX"
            />
          </Labeled>
          <Labeled
            label="Google Tag Manager ID"
            hint="Starts with GTM-… Loads alongside GA if both set."
          >
            <Input
              value={settings.seo_google_tag_manager_id}
              onChange={(e) => update("seo_google_tag_manager_id", e.target.value)}
              placeholder="GTM-XXXXXXX"
            />
          </Labeled>
        </Row>
        <Row>
          <Labeled
            label="Google Search Console verification"
            hint="The content value of the google-site-verification meta tag."
          >
            <Input
              value={settings.seo_google_site_verification}
              onChange={(e) => update("seo_google_site_verification", e.target.value)}
            />
          </Labeled>
          <Labeled
            label="Bing Webmaster verification"
            hint="The content value of the msvalidate.01 meta tag."
          >
            <Input
              value={settings.seo_bing_site_verification}
              onChange={(e) => update("seo_bing_site_verification", e.target.value)}
            />
          </Labeled>
        </Row>
        <Labeled
          label="Robots directive"
          hint="Controls sitewide indexing. 'all' is production; 'noindex' / 'dev' blocks search engines."
        >
          <select
            value={settings.seo_robots_directive || "all"}
            onChange={(e) => update("seo_robots_directive", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm"
          >
            <option value="all">all — index + follow (production)</option>
            <option value="noindex">noindex — block search indexing</option>
            <option value="dev">dev — disallow all crawlers (staging)</option>
          </select>
        </Labeled>
      </Section>

      <Section title="AI Concierge" icon={Sparkles}>
        <Labeled label="Enabled">
          <select
            value={settings.ai_enabled || "true"}
            onChange={(e) => update("ai_enabled", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm"
          >
            <option value="true">On — floating concierge is active</option>
            <option value="false">Off — API returns 503 and chat is hidden</option>
          </select>
        </Labeled>
        <Labeled
          label="Model"
          hint="For cloud providers use a provider-prefix string (openai/gpt-4o-mini, anthropic/claude-haiku-4-5). For a local LLM or OpenAI-compatible gateway, use the model ID only (e.g. llama3.1:8b, qwen2.5:7b, llama-3.1-70b-versatile)."
        >
          <Input
            value={settings.ai_model}
            onChange={(e) => update("ai_model", e.target.value)}
            placeholder="openai/gpt-4o-mini"
          />
        </Labeled>
        <Labeled
          label="Base URL (optional)"
          hint='Set to the /v1 endpoint of any OpenAI-compatible server — Ollama ("http://localhost:11434/v1"), Groq ("https://api.groq.com/openai/v1"), LM Studio, vLLM, Together, etc. Leave blank to use the cloud provider specified by the model prefix.'
        >
          <Input
            value={settings.ai_base_url}
            onChange={(e) => update("ai_base_url", e.target.value)}
            placeholder="http://localhost:11434/v1"
          />
        </Labeled>
        <Labeled
          label="API key env var (optional)"
          hint="Name of the env var that holds the bearer token for the base URL (e.g. GROQ_API_KEY, TOGETHER_API_KEY). Leave blank for Ollama / unauthenticated local servers."
        >
          <Input
            value={settings.ai_api_key_env}
            onChange={(e) => update("ai_api_key_env", e.target.value)}
            placeholder="GROQ_API_KEY"
          />
        </Labeled>
        <Labeled
          label="Welcome message"
          hint="First line shown when a guest opens the concierge. Plain text."
        >
          <Input
            value={settings.ai_welcome_message}
            onChange={(e) => update("ai_welcome_message", e.target.value)}
            placeholder="Hi! I'm your Galt House concierge. How can I help?"
          />
        </Labeled>
        <Labeled
          label="System prompt"
          hint="Controls the concierge's personality, guardrails, and tool-use guidance. Supports {{hotel_name}}, {{tagline}}, {{address}}, {{phone}}, {{email}}, {{room_count}}, {{booking_url}} placeholders. Leave blank to use the built-in default."
        >
          <textarea
            value={settings.ai_system_prompt}
            onChange={(e) => update("ai_system_prompt", e.target.value)}
            rows={14}
            className="w-full px-3 py-2 rounded-md border border-border bg-background font-mono text-xs"
            placeholder="Leave blank for the default prompt..."
          />
        </Labeled>
      </Section>

      <div className="flex justify-end pt-4">
        <Button onClick={save} disabled={saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save all
        </Button>
      </div>
    </div>
  )
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
}

function Labeled({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="text-sm font-medium text-foreground block mb-1">{label}</label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground mt-1">{hint}</p> : null}
    </div>
  )
}

function ColorField({
  label,
  value,
  onChange,
  defaultHex,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  defaultHex: string
}) {
  const effective = value || defaultHex
  return (
    <div>
      <label className="text-sm font-medium text-foreground block mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={effective}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-9 w-12 rounded border border-border cursor-pointer bg-transparent"
          aria-label={`${label} color picker`}
        />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={defaultHex}
          className="font-mono text-xs"
        />
      </div>
    </div>
  )
}
