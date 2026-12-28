import { APIError, type Endpoint, type PayloadRequest } from 'payload'

import { requirePermission } from '@/lib/access/require'
import { fetchYouTubeInfo } from '@/lib/testimonials/availability'
import {
  parseYouTubeId,
  YOUTUBE_LINK_ERROR,
  youtubeThumbnailUrl,
} from '@/lib/testimonials/youtube'

/**
 * `GET /api/testimonials/youtube-info?url=` (spec 19 G6). Shows the editor the video's title and
 * thumbnail once a valid link is pasted. Needs Pages edit rights. The oEmbed request is built from
 * the parsed video ID only, so this cannot be used to fetch any other address.
 */
export async function youtubeInfoHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('pages.edit', req)
  const raw = typeof req.query?.url === 'string' ? req.query.url : ''
  const id = parseYouTubeId(raw)
  if (!id) throw new APIError(YOUTUBE_LINK_ERROR, 400)

  const info = await fetchYouTubeInfo(id)
  return Response.json({
    id,
    // `null` when YouTube could not be reached: the editor shows the link as recognised only.
    available: info ? info.available : null,
    title: info?.title ?? null,
    authorName: info?.authorName ?? null,
    thumbnailUrl: youtubeThumbnailUrl(id),
  })
}

export const youtubeInfoEndpoint: Endpoint = {
  path: '/youtube-info',
  method: 'get',
  handler: youtubeInfoHandler,
}
