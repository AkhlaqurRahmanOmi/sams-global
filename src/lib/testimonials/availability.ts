import { youtubeWatchUrl } from './youtube'

/**
 * YouTube oEmbed lookups (spec 19 Stage G). The request URL is built from a parsed 11-character
 * video ID only, never from editor input, so the server cannot be pointed at another host.
 */

export interface YouTubeVideoInfo {
  /** `false` when YouTube answers 401/403/404: the video was removed, made private or blocks embeds. */
  available: boolean
  title: string | null
  authorName: string | null
  thumbnailUrl: string | null
}

const OEMBED_ENDPOINT = 'https://www.youtube.com/oembed'
const GONE_STATUSES = new Set([400, 401, 403, 404])

export async function fetchYouTubeInfo(id: string): Promise<YouTubeVideoInfo | null> {
  const url = `${OEMBED_ENDPOINT}?${new URLSearchParams({ url: youtubeWatchUrl(id), format: 'json' })}`
  try {
    const res = await fetch(url, {
      headers: { accept: 'application/json' },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(4000),
    })
    if (GONE_STATUSES.has(res.status)) {
      return { available: false, title: null, authorName: null, thumbnailUrl: null }
    }
    if (!res.ok) return null
    const body = (await res.json()) as {
      title?: unknown
      author_name?: unknown
      thumbnail_url?: unknown
    }
    return {
      available: true,
      title: typeof body.title === 'string' ? body.title : null,
      authorName: typeof body.author_name === 'string' ? body.author_name : null,
      thumbnailUrl: typeof body.thumbnail_url === 'string' ? body.thumbnail_url : null,
    }
  } catch {
    // Network trouble is not proof the video is gone: show it as available.
    return null
  }
}

/** Map of video ID to availability. Unknown (lookup failed) counts as available. */
export async function checkYouTubeVideos(ids: readonly string[]): Promise<Map<string, boolean>> {
  const unique = [...new Set(ids)]
  const results = await Promise.all(unique.map(async (id) => [id, await fetchYouTubeInfo(id)] as const))
  return new Map(results.map(([id, info]) => [id, info ? info.available : true]))
}
