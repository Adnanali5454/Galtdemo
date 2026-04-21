// Lightweight helpers for turning editor-produced HTML into plain text
// for card previews / meta descriptions / anywhere we can't render tags.

/**
 * Strip all HTML tags and collapse whitespace. Safe to call on
 * possibly-null values.
 */
export function stripHtml(input: string | null | undefined): string {
  if (!input) return ""
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * True if the value contains at least one HTML tag.
 */
export function isHtml(input: string | null | undefined): boolean {
  if (!input) return false
  return /<[^>]+>/.test(input)
}
