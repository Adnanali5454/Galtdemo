import "server-only"
import { createClient } from "@/lib/supabase/server"
import type { LightboxRow } from "@/components/lightbox/types"

export async function getActiveLightboxes(): Promise<LightboxRow[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("lightboxes")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true })
  if (error || !data) return []
  return data as LightboxRow[]
}
