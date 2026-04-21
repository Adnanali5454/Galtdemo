export type LightboxTemplate = "classic" | "split" | "video" | "newsletter"
export type LightboxTrigger = "page_load" | "exit_intent" | "scroll_percent" | "manual"

export interface LightboxRow {
  id: string
  name: string
  template: LightboxTemplate
  trigger_type: LightboxTrigger
  trigger_value: number | null
  pages_include: string[] | null
  pages_exclude: string[] | null
  show_once: boolean
  heading: string | null
  body: string | null
  image_url: string | null
  video_url: string | null
  cta_text: string | null
  cta_url: string | null
  secondary_cta_text: string | null
  secondary_cta_url: string | null
  background_color: string | null
  text_color: string | null
  is_published: boolean
  display_order: number
}

export function matchesPath(
  lb: Pick<LightboxRow, "pages_include" | "pages_exclude">,
  path: string,
): boolean {
  const include = lb.pages_include
  const exclude = lb.pages_exclude
  if (exclude && exclude.length) {
    for (const p of exclude) if (p && pathMatches(path, p)) return false
  }
  if (!include || include.length === 0) return true
  for (const p of include) if (p && pathMatches(path, p)) return true
  return false
}

function pathMatches(current: string, pattern: string): boolean {
  if (pattern === current) return true
  if (pattern.endsWith("/*")) {
    return current.startsWith(pattern.slice(0, -2))
  }
  return false
}
