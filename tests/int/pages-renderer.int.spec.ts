import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { PageRenderer } from '@/components/organisms/PageRenderer'
import type { CreatedPageContent } from '@/lib/pages/types'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

describe('F5: PageRenderer shared output, unfilled block omission, and hidden section exclusion', () => {
  it('omits hidden sections, unfilled blocks, and bracketed hints, and renders identically for public & preview', async () => {
    const samplePage: CreatedPageContent = {
      title: 'Spring Showcase',
      slug: 'spring-showcase',
      starter: 'event',
      hero: {
        headline: 'Spring Showcase 2027',
        subtitle: 'Live campus briefing.',
        details: '[Hint line omitted]',
        primaryLabel: 'Register now',
        primaryHref: '/contact/',
      },
      sections: [
        {
          id: 's-visible',
          layout: 'main-side',
          bg: 'pale',
          heading: 'Overview',
          hidden: false,
          columns: [
            [
              {
                id: 'b-text',
                type: 'text',
                md: '### Key notes\n[Hint line omitted]\nReal welcome text.',
              },
              {
                id: 'b-unfilled-btn',
                type: 'button',
                label: 'Empty button',
                href: '',
                style: 'primary',
              },
            ],
            [
              {
                id: 'b-agenda',
                type: 'agenda',
                title: 'Schedule',
                days: [
                  {
                    id: 'd1',
                    label: 'Day 1',
                    items: [
                      { id: 'i1', time: '09:30', title: '[Session title]' },
                      { id: 'i2', time: '10:00', title: 'Opening keynote' },
                    ],
                  },
                ],
              },
            ],
          ],
        },
        {
          id: 's-hidden',
          layout: 'full',
          bg: 'teal',
          heading: 'Hidden Section',
          hidden: true,
          columns: [[{ id: 'b-hid', type: 'text', md: 'Should not appear' }], []],
        },
      ],
    }

    const publicHtml = renderToStaticMarkup(createElement(PageRenderer, { page: samplePage }))

    const { PageFrameClient } = await import('@/app/(preview)/%5Fpreview/page/[id]/PageFrameClient')
    const previewHtml = renderToStaticMarkup(
      createElement(PageFrameClient, {
        initial: samplePage,
        brochuresBySlug: {},
        statisticsById: {},
      }),
    )

    expect(publicHtml).toBe(previewHtml)
    expect(publicHtml).toContain('Spring Showcase 2027')
    expect(publicHtml).toContain('Real welcome text.')
    expect(publicHtml).toContain('Opening keynote')
    expect(publicHtml).not.toContain('Hint line omitted')
    expect(publicHtml).not.toContain('Empty button')
    expect(publicHtml).not.toContain('[Session title]')
    expect(publicHtml).not.toContain('Hidden Section')
    expect(publicHtml).not.toContain('Should not appear')
  })
})
