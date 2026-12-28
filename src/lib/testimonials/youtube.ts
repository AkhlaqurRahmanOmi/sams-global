/**
 * YouTube links for video testimonials (spec 19, Stage G; FR-TS-7 as changed 2026-12-20).
 * Editors paste any YouTube link; only the 11-character video ID is stored, and the player
 * always uses the privacy-enhanced `youtube-nocookie.com` embed. Pure module: safe in client code.
 */

export const YOUTUBE_EMBED_ORIGIN = 'https://www.youtube-nocookie.com'
export const YOUTUBE_THUMBNAIL_HOST = 'i.ytimg.com'
export const YOUTUBE_LINK_ERROR = 'Paste a YouTube link'

const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

const WATCH_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'])
const EMBED_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
])

function cleanId(value: string | null | undefined): string | null {
  if (!value) return null
  return ID_PATTERN.test(value) ? value : null
}

/**
 * Returns the video ID for a YouTube link, or `null` for anything else.
 * Accepts watch (`/watch?v=`), short (`youtu.be/<id>`), Shorts (`/shorts/<id>`),
 * Live (`/live/<id>`) and embed (`/embed/<id>`, also on youtube-nocookie.com) links.
 * Only `https` (or scheme-less) links are accepted.
 */
export function parseYouTubeId(input: string | null | undefined): string | null {
  const raw = (input ?? '').trim()
  if (!raw) return null

  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`
  let url: URL
  try {
    url = new URL(withScheme)
  } catch {
    return null
  }

  if (url.protocol !== 'https:') return null

  const host = url.hostname.toLowerCase()
  const segments = url.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be') {
    return cleanId(segments[0])
  }

  if (WATCH_HOSTS.has(host)) {
    if (segments[0] === 'watch') return cleanId(url.searchParams.get('v'))
    if (segments[0] === 'shorts' || segments[0] === 'live') return cleanId(segments[1])
  }

  if (EMBED_HOSTS.has(host) && segments[0] === 'embed') {
    return cleanId(segments[1])
  }

  return null
}

export function isYouTubeId(value: string | null | undefined): value is string {
  return Boolean(value && ID_PATTERN.test(value))
}

/** The player URL, loaded only after the visitor presses play (FR-TS-9), so autoplay is safe. */
export function youtubeEmbedUrl(id: string): string {
  const params = new URLSearchParams({
    autoplay: '1',
    cc_load_policy: '1',
    rel: '0',
    modestbranding: '1',
  })
  return `${YOUTUBE_EMBED_ORIGIN}/embed/${id}?${params.toString()}`
}

export function youtubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`
}

/** Fallback cover when the editor has not uploaded one (decision 2026-12-20). */
export function youtubeThumbnailUrl(id: string): string {
  return `https://${YOUTUBE_THUMBNAIL_HOST}/vi/${id}/hqdefault.jpg`
}

const DURATION_PATTERN = /^(?:(\d{1,2}):)?([0-5]?\d):([0-5]\d)$/

/** Optional video length typed by the editor, `m:ss` or `h:mm:ss`. Returns the tidy form or `null`. */
export function normaliseDuration(input: string | null | undefined): string | null {
  const raw = (input ?? '').trim()
  if (!raw) return null
  const match = DURATION_PATTERN.exec(raw)
  if (!match) return null
  const [, hours, minutes, seconds] = match
  if (hours) return `${Number(hours)}:${minutes.padStart(2, '0')}:${seconds}`
  return `${Number(minutes)}:${seconds}`
}
