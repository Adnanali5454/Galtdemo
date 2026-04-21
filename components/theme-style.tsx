import { getSiteSettings } from "@/lib/site-settings"

// Server component — renders a <style> tag that overrides the root CSS
// custom properties from globals.css with whatever the admin has saved
// in site_settings. Included from app/layout.tsx so it applies to every
// page (public + admin).
//
// Empty/absent values skip the override so defaults from globals.css win.
export async function ThemeStyle() {
  const s = await getSiteSettings()

  const colorRules: { cssVar: string; value: string | null | undefined }[] = [
    { cssVar: "--primary", value: s.theme_primary },
    { cssVar: "--secondary", value: s.theme_secondary },
    { cssVar: "--background", value: s.theme_background },
    { cssVar: "--foreground", value: s.theme_foreground },
    { cssVar: "--accent", value: s.theme_accent },
    { cssVar: "--gold", value: s.theme_gold },
    { cssVar: "--navy", value: s.theme_navy },
    { cssVar: "--cream", value: s.theme_cream },
    // Derived: keep ring/chart-1/sidebar-primary in sync with primary/gold
    { cssVar: "--ring", value: s.theme_primary || s.theme_gold },
  ]

  const radius = s.theme_radius
  const fontSans = s.theme_font_sans
  const fontSerif = s.theme_font_serif

  const declarations: string[] = []
  for (const { cssVar, value } of colorRules) {
    if (value && /^#[0-9a-fA-F]{3,8}$|^rgb|^hsl|^oklch/.test(value.trim())) {
      declarations.push(`${cssVar}: ${value.trim()};`)
    }
  }
  if (radius && /^\d+(\.\d+)?$/.test(String(radius).trim())) {
    declarations.push(`--radius: ${radius}rem;`)
  }
  if (fontSans && fontSans.trim()) {
    declarations.push(`--font-sans: "${fontSans.replace(/"/g, "")}", system-ui, sans-serif;`)
  }
  if (fontSerif && fontSerif.trim()) {
    declarations.push(`--font-serif: "${fontSerif.replace(/"/g, "")}", Georgia, serif;`)
    declarations.push(`--font-display: "${fontSerif.replace(/"/g, "")}", Georgia, serif;`)
  }

  if (declarations.length === 0) return null

  const css = `:root {\n  ${declarations.join("\n  ")}\n}`

  // Also pull any non-default Google Fonts that the admin typed in.
  const googleFontLinks: string[] = []
  for (const font of [fontSans, fontSerif]) {
    const trimmed = (font || "").trim()
    if (!trimmed) continue
    const family = trimmed.replace(/\s+/g, "+")
    googleFontLinks.push(
      `https://fonts.googleapis.com/css2?family=${family}:wght@400;500;600;700&display=swap`,
    )
  }

  return (
    <>
      {googleFontLinks.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </>
  )
}
