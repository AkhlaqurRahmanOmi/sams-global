import { describe, expect, it, vi } from 'vitest'

vi.mock('next/cache', () => ({
  revalidateTag: vi.fn(),
  unstable_cache: (fn: unknown) => fn,
}))

import {
  DURATION_ERROR,
  deriveYouTubeId,
  enforceVideoBeforePublish,
  QUOTE_REQUIRED_ERROR,
  Testimonials,
  videoPublishMessage,
  videoPublishProblems,
} from '@/payload/collections/Testimonials'
import { YOUTUBE_LINK_ERROR } from '@/lib/testimonials/youtube'

const ID = 'dQw4w9WgXcQ'
const hookArgs = {
  collection: {} as never,
  context: {},
  operation: 'update' as const,
  req: {} as never,
}

const completeVideo = {
  type: 'video',
  youtubeId: ID,
  coverAlt: 'A lecturer speaking in a seminar room',
  transcript: 'We moved our commission claims to SAMS Pay.',
  captionsOnYouTube: true,
}

describe('G2: video testimonial fields (FR-TS-5 and FR-TS-7 as changed)', () => {
  it('adds the video fields and no video or captions upload', () => {
    const names = Testimonials.fields.map((f) => ('name' in f ? f.name : ''))
    for (const name of [
      'type',
      'speakerName',
      'speakerRole',
      'youtubeUrl',
      'youtubeId',
      'duration',
      'cover',
      'coverAlt',
      'transcript',
      'captionsOnYouTube',
    ]) {
      expect(names).toContain(name)
    }
    const uploads = Testimonials.fields.filter((f) => f.type === 'upload')
    expect(uploads.map((f) => ('name' in f ? f.name : ''))).toEqual(['cover'])
  })

  it('stores only the video ID from any YouTube link', () => {
    const data = { type: 'video', youtubeUrl: ` https://youtu.be/${ID}?si=x ` }
    const out = deriveYouTubeId({ ...hookArgs, data, originalDoc: {} }) as typeof data & {
      youtubeId?: string
    }
    expect(out.youtubeId).toBe(ID)
    expect(out.youtubeUrl).toBe(`https://youtu.be/${ID}?si=x`)
  })

  it('refuses a bad link with "Paste a YouTube link", drafts included', () => {
    for (const youtubeUrl of ['https://vimeo.com/123456789', 'https://example.com/v.mp4']) {
      expect(() =>
        deriveYouTubeId({
          ...hookArgs,
          data: { type: 'video', youtubeUrl, _status: 'draft' },
          originalDoc: {},
        }),
      ).toThrow(YOUTUBE_LINK_ERROR)
    }
  })

  it('clears the ID when the link is emptied, and leaves written quotes alone', () => {
    const cleared = deriveYouTubeId({
      ...hookArgs,
      data: { type: 'video', youtubeUrl: '' },
      originalDoc: { youtubeId: ID },
    }) as { youtubeId?: string | null }
    expect(cleared.youtubeId).toBeNull()

    const quote = { type: 'quote', youtubeUrl: 'not a link' }
    expect(deriveYouTubeId({ ...hookArgs, data: quote, originalDoc: {} })).toEqual(quote)
  })

  it('checks the optional video length', () => {
    const ok = deriveYouTubeId({
      ...hookArgs,
      data: { type: 'video', duration: '02:14' },
      originalDoc: {},
    }) as { duration?: string }
    expect(ok.duration).toBe('2:14')
    expect(() =>
      deriveYouTubeId({ ...hookArgs, data: { type: 'video', duration: 'two minutes' }, originalDoc: {} }),
    ).toThrow(DURATION_ERROR)
  })
})

describe('G3: video publish gate (FR-TS-8 as changed)', () => {
  it('names every missing item', () => {
    const problems = videoPublishProblems({ type: 'video' })
    expect(problems).toEqual([
      'a YouTube link',
      'alternative text for the cover image',
      'a transcript',
      'confirmation that captions are switched on for this video on YouTube',
    ])
    expect(videoPublishMessage(problems)).toBe(
      'Before publishing this video testimonial, add a YouTube link, alternative text for the cover image, a transcript and confirmation that captions are switched on for this video on YouTube.',
    )
  })

  it('refuses publishing an incomplete video and allows drafts', () => {
    expect(() =>
      enforceVideoBeforePublish({
        ...hookArgs,
        data: { _status: 'published' },
        originalDoc: { ...completeVideo, captionsOnYouTube: false },
      }),
    ).toThrow(
      'Before publishing this video testimonial, add confirmation that captions are switched on for this video on YouTube.',
    )

    const draft = { _status: 'draft', type: 'video' }
    expect(enforceVideoBeforePublish({ ...hookArgs, data: draft, originalDoc: {} })).toEqual(draft)
  })

  it('publishes a complete video without a quote or uploaded cover', () => {
    const data = { ...completeVideo, _status: 'published' }
    expect(enforceVideoBeforePublish({ ...hookArgs, data, originalDoc: {} })).toEqual(data)
  })

  it('still needs the quote for a written testimonial', () => {
    expect(() =>
      enforceVideoBeforePublish({
        ...hookArgs,
        data: { type: 'quote', quote: '   ', _status: 'draft' },
        originalDoc: {},
      }),
    ).toThrow(QUOTE_REQUIRED_ERROR)
  })
})
