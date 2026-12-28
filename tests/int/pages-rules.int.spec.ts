import { describe, expect, it } from 'vitest'

import {
  countStarterPlaceholders,
  isBlockFilled,
  isSectionFilled,
  stripHintLines,
} from '@/lib/pages/fill'
import { newSection, switchSectionLayout } from '@/lib/pages/layout'
import { validatePageInternalRefs } from '@/lib/pages/refs'
import { RESERVED_PAGE_SLUGS, validatePageSlug } from '@/lib/pages/slug'
import { buildStarterPage } from '@/lib/pages/starters'

describe('F1: slug checks across reserved list, built-ins, policies, and created pages', () => {
  it('rejects every FR-PG-10 reserved slug, built-in route, policy route, and other page slug', () => {
    for (const reserved of RESERVED_PAGE_SLUGS) {
      const check = validatePageSlug(reserved)
      expect(check).not.toBe(true)
    }

    expect(validatePageSlug('home')).toMatch(/Homepage/)
    expect(validatePageSlug('privacy-policy')).toMatch(/Privacy Policy/)

    const collision = validatePageSlug('spring-briefing', {
      existingPages: [
        { id: 'p-1', slug: 'spring-briefing', title: 'Spring Briefing', archived: true },
      ],
    })
    expect(collision).toMatch(/Spring Briefing/)
    expect(collision).toMatch(/archived/)

    // Editing the same document allows keeping its own slug
    expect(
      validatePageSlug('spring-briefing', {
        currentId: 'p-1',
        existingPages: [{ id: 'p-1', slug: 'spring-briefing', title: 'Spring Briefing' }],
      }),
    ).toBe(true)

    expect(validatePageSlug('new-partner-summit')).toBe(true)
  })
})

describe('F2: fill rules, hint stripping, layout splitAt, and internal ref checks', () => {
  it('strips bracketed starter hint lines and applies per-block fill rules (FR-PB-6/7/8)', () => {
    expect(stripHintLines('### Practical details\n[Date and venue]\n- [Point]\nBring ID.')).toBe(
      '### Practical details\nBring ID.',
    )

    const starter = buildStarterPage('event', 'Autumn Fair', 'autumn-fair')
    expect(countStarterPlaceholders(starter)).toBe(7)
    // Untouched starter blocks with ph=true or hint-only lines count as unfilled
    expect(starter.sections.every((s) => !isSectionFilled(s))).toBe(true)

    expect(isBlockFilled({ id: 'b1', type: 'text', md: '[Placeholder only]' })).toBe(false)
    expect(isBlockFilled({ id: 'b1', type: 'text', md: 'Real prose content.' })).toBe(true)
    expect(isBlockFilled({ id: 'b2', type: 'button', label: 'Apply', href: '', style: 'primary' })).toBe(false)
    expect(isBlockFilled({ id: 'b2', type: 'button', label: 'Apply', href: '/contact/', style: 'primary' })).toBe(true)
    expect(
      isBlockFilled({
        id: 'b3',
        type: 'agenda',
        days: [{ id: 'd', label: 'Day 1', items: [{ id: 'i', time: '09:00', title: '[Session title]' }] }],
      }),
    ).toBe(false)
    expect(
      isBlockFilled({
        id: 'b3',
        type: 'agenda',
        days: [{ id: 'd', label: 'Day 1', items: [{ id: 'i', time: '09:00', title: 'Keynote' }] }],
      }),
    ).toBe(true)
    expect(
      isBlockFilled({
        id: 'b4',
        type: 'speakers',
        people: [{ id: 'p', name: '[Speaker name]' }],
      }),
    ).toBe(false)
    expect(
      isBlockFilled({
        id: 'b4',
        type: 'speakers',
        people: [{ id: 'p', name: 'Dr Sarah Lee' }],
      }),
    ).toBe(true)

    const hiddenSection = newSection('full', 's-hid')
    hiddenSection.hidden = true
    hiddenSection.columns[0].push({ id: 'tx', type: 'text', md: 'Visible text' })
    expect(isSectionFilled(hiddenSection)).toBe(false)
  })

  it('preserves blocks and remembers splitAt when switching layout to full and back (FR-PB-5)', () => {
    const sec = newSection('halves', 's-1')
    sec.columns = [
      [
        { id: 'a', type: 'text', md: 'Left 1' },
        { id: 'b', type: 'text', md: 'Left 2' },
      ],
      [{ id: 'c', type: 'text', md: 'Right 1' }],
    ]

    const merged = switchSectionLayout(sec, 'full')
    expect(merged.layout).toBe('full')
    expect(merged.splitAt).toBe(2)
    expect(merged.columns[0].map((x) => x.id)).toEqual(['a', 'b', 'c'])
    expect(merged.columns[1]).toEqual([])

    const restored = switchSectionLayout(merged, 'main-side')
    expect(restored.layout).toBe('main-side')
    expect(restored.splitAt).toBeUndefined()
    expect(restored.columns[0].map((x) => x.id)).toEqual(['a', 'b'])
    expect(restored.columns[1].map((x) => x.id)).toEqual(['c'])
  })

  it('rejects internal links to archived or unpublished targets and names the target (FR-PB-9)', async () => {
    const page: Parameters<typeof validatePageInternalRefs>[0]['page'] = {
      hero: { headline: 'Summit', primaryLabel: 'Register', primaryHref: '/archived-event/' },
      sections: [
        {
          id: 's1',
          layout: 'full',
          bg: 'white',
          columns: [
            [{ id: 'b1', type: 'button', label: 'Details', href: '/about/', style: 'primary' }],
            [],
          ],
        },
      ],
    }

    const res = await validatePageInternalRefs({
      page,
      resolveRouteStatus: async (path) => {
        if (path === '/archived-event/') {
          return { published: true, archived: true, label: 'Archived Event' }
        }
        return { published: true, archived: false, label: 'About' }
      },
    })
    expect(res).toMatch(/Archived Event/)
    expect(res).toMatch(/archived/)

    const okRes = await validatePageInternalRefs({
      page: {
        hero: { headline: 'Summit', primaryLabel: 'Contact', primaryHref: '/contact/' },
        sections: [],
      },
      resolveRouteStatus: async () => ({ published: true, archived: false, label: 'Contact' }),
    })
    expect(okRes).toBe(true)
  })
})
