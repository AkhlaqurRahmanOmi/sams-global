import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

const ID_OK = 'dQw4w9WgXcQ'
const ID_GONE = 'aaaaaaaaaaa'

const org = (name: string) => ({
  id: `org-${name}`,
  name,
  kind: 'university',
  logo: null,
  logoRightsConfirmed: false,
  website: null,
  description: null,
  _status: 'published',
})

const docs = [
  { id: 'q1', type: 'quote', quote: 'Written quote one', organisation: org('Keele'), product: null },
  {
    id: 'v1',
    type: 'video',
    quote: 'Short quote with the video',
    organisation: org('Leeds'),
    product: null,
    speakerName: 'Dr Priya Shah',
    speakerRole: 'Head of Partnerships',
    youtubeId: ID_OK,
    duration: '2:14',
    cover: null,
    coverAlt: 'Priya Shah speaking in a seminar room',
    transcript: 'Line one.\nLine two.',
    captionsOnYouTube: true,
  },
  {
    id: 'v2',
    type: 'video',
    quote: null,
    organisation: org('York'),
    product: null,
    youtubeId: ID_GONE,
    cover: null,
    coverAlt: 'York campus',
    transcript: 'Transcript',
    captionsOnYouTube: true,
  },
  // Incomplete video (no transcript): never shown, even if it slipped past the gate.
  {
    id: 'v3',
    type: 'video',
    organisation: org('Hull'),
    youtubeId: ID_OK,
    coverAlt: 'Hull',
    transcript: '',
    captionsOnYouTube: true,
  },
]

const mockState = vi.hoisted(() => ({
  find: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidateTag: vi.fn(),
  unstable_cache: (fn: unknown) => fn,
}))
vi.mock('@/lib/payload', () => ({
  getPayloadClient: vi.fn(async () => ({
    find: mockState.find,
    findGlobal: vi.fn(async () => ({ _status: 'published', order: ['v2', 'q1', 'v1'] })),
  })),
}))

import { fetchPublishedTestimonials, getPublishedTestimonials } from '@/lib/testimonials'
import { PartnersSay } from '@/components/organisms/PartnersSay'
import { VideoTestimonial } from '@/components/molecules/VideoTestimonial'

function stubOEmbed() {
  const fetchMock = vi.fn(async (input: string | URL) => {
    const url = String(input)
    if (url.includes(ID_GONE)) return new Response('Not Found', { status: 404 })
    return Response.json({ title: 'A video', author_name: 'SAMS', thumbnail_url: 'x' })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
  mockState.find.mockReset()
})

describe('G5b: About and /what-our-partners-say/ read the same published rows (FR-TS-1)', () => {
  it('splits published rows into written quotes and complete videos, in the published order', async () => {
    mockState.find.mockResolvedValue({ docs })
    const fetchMock = stubOEmbed()

    const { quotes, videos } = await fetchPublishedTestimonials()

    expect(quotes.map((q) => q.id)).toEqual(['q1'])
    expect(videos.map((v) => v.id)).toEqual(['v2', 'v1'])
    expect(videos.find((v) => v.id === 'v2')?.available).toBe(false)
    expect(videos.find((v) => v.id === 'v1')).toMatchObject({
      available: true,
      cover: { src: `https://i.ytimg.com/vi/${ID_OK}/hqdefault.jpg`, fromYouTube: true },
      watchUrl: `https://www.youtube.com/watch?v=${ID_OK}`,
    })

    // Only the oEmbed host is called, never the player host.
    for (const [url] of fetchMock.mock.calls) {
      expect(new URL(String(url)).origin).toBe('https://www.youtube.com')
    }

    const where = mockState.find.mock.calls[0][0].where
    expect(JSON.stringify(where)).toContain('"published"')
    expect(JSON.stringify(where)).toContain('"approved"')
  })

  it('serves the page from the same loader as About', async () => {
    mockState.find.mockResolvedValue({ docs })
    stubOEmbed()
    const fromPage = await getPublishedTestimonials()
    const fromAbout = await fetchPublishedTestimonials()
    expect(fromPage).toEqual(fromAbout)
  })
})

describe('G5: VideoTestimonial loads YouTube only on press (FR-TS-9)', () => {
  it('renders the cover and play button with no player iframe before the press', async () => {
    mockState.find.mockResolvedValue({ docs })
    stubOEmbed()
    const testimonials = await fetchPublishedTestimonials()
    const html = renderToStaticMarkup(createElement(PartnersSay, { testimonials }))

    expect(html).toContain('What our Partners Say')
    expect(html).toContain('Video testimonials')
    expect(html).toContain('From the teams using SAMS')
    expect(html).not.toContain('<iframe')
    expect(html).not.toContain('youtube-nocookie.com')
    expect(html).toContain('2:14 · Play video')
    expect(html).toContain('aria-label="Play video: Leeds, Dr Priya Shah, Head of Partnerships"')
    expect(html).toContain('Read the transcript')
    expect(html).toContain('This video is no longer available')
  })

  it('hides the video section when none is published', () => {
    const html = renderToStaticMarkup(
      createElement(PartnersSay, { testimonials: { quotes: [], videos: [] } }),
    )
    expect(html).not.toContain('Video testimonials')
  })

  it('inserts the nocookie player with captions on after the press', async () => {
    const { render, fireEvent, screen } = await import('@testing-library/react')
    mockState.find.mockResolvedValue({ docs })
    stubOEmbed()
    const { videos } = await fetchPublishedTestimonials()
    const item = videos.find((v) => v.id === 'v1')!
    const { container } = render(createElement(VideoTestimonial, { item }))
    expect(container.querySelector('iframe')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Play video: Leeds/ }))
    const frame = container.querySelector('iframe')
    expect(frame).not.toBeNull()
    const src = new URL(frame!.getAttribute('src')!)
    expect(src.origin).toBe('https://www.youtube-nocookie.com')
    expect(src.searchParams.get('cc_load_policy')).toBe('1')
    expect(src.searchParams.get('autoplay')).toBe('1')
  })
})
