// Media helpers — small utilities to distinguish images/videos by URL.

export function isVideoUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i.test(url)
}

export function isYoutubeUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)/i.test(url)
}

export function isVimeoUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return /vimeo\.com\/(?:video\/)?\d+/i.test(url)
}

export function isEmbedVideoUrl(url: string | null | undefined): boolean {
  return isYoutubeUrl(url) || isVimeoUrl(url)
}

export function youtubeEmbedUrl(url: string): string | null {
  const m =
    url.match(/youtube\.com\/watch\?v=([\w-]+)/i) ||
    url.match(/youtu\.be\/([\w-]+)/i) ||
    url.match(/youtube\.com\/embed\/([\w-]+)/i)
  return m ? `https://www.youtube.com/embed/${m[1]}` : null
}

export function vimeoEmbedUrl(url: string): string | null {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)
  return m ? `https://player.vimeo.com/video/${m[1]}` : null
}

export function embedUrlFor(url: string | null | undefined): string | null {
  if (!url) return null
  return youtubeEmbedUrl(url) || vimeoEmbedUrl(url)
}

export function isMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return isVideoUrl(url) || isEmbedVideoUrl(url) || /\.(jpe?g|png|gif|webp|avif|svg)(\?.*)?$/i.test(url)
}
