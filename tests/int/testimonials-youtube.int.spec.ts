import { describe, expect, it } from 'vitest'

import {
  normaliseDuration,
  parseYouTubeId,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
} from '@/lib/testimonials/youtube'

const ID = 'dQw4w9WgXcQ'

describe('G1: YouTube links for video testimonials (FR-TS-7 as changed)', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}&t=42s`,
    `https://m.youtube.com/watch?feature=share&v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc123`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/live/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}?rel=0`,
    `www.youtube.com/watch?v=${ID}`,
    `  https://youtu.be/${ID}  `,
  ])('accepts %s', (link) => {
    expect(parseYouTubeId(link)).toBe(ID)
  })

  it.each([
    '',
    'not a link',
    `http://www.youtube.com/watch?v=${ID}`,
    'https://vimeo.com/123456789',
    'https://player.vimeo.com/video/123456789',
    `https://example.com/watch?v=${ID}`,
    `https://www.youtube.com.evil.com/watch?v=${ID}`,
    'https://www.youtube.com/watch?v=short',
    'https://www.youtube.com/channel/UC123',
    `javascript:alert(1)//youtu.be/${ID}`,
  ])('rejects %s', (link) => {
    expect(parseYouTubeId(link)).toBeNull()
  })

  it('builds the nocookie embed URL with captions on and the thumbnail URL', () => {
    const embed = new URL(youtubeEmbedUrl(ID))
    expect(embed.origin).toBe('https://www.youtube-nocookie.com')
    expect(embed.pathname).toBe(`/embed/${ID}`)
    expect(embed.searchParams.get('cc_load_policy')).toBe('1')
    expect(embed.searchParams.get('autoplay')).toBe('1')
    expect(youtubeThumbnailUrl(ID)).toBe(`https://i.ytimg.com/vi/${ID}/hqdefault.jpg`)
  })

  it('normalises the optional video length', () => {
    expect(normaliseDuration('2:14')).toBe('2:14')
    expect(normaliseDuration('02:14')).toBe('2:14')
    expect(normaliseDuration('1:02:03')).toBe('1:02:03')
    expect(normaliseDuration('')).toBeNull()
    expect(normaliseDuration('2m14')).toBeNull()
    expect(normaliseDuration('2:75')).toBeNull()
  })
})
