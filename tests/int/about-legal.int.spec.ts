import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { POLICY_SOURCE, type PolicyKey } from '@/content/policies'
import { getInitials } from '@/lib/about'
import { toPublicOrganisation } from '@/lib/organisations'
import { POLICIES } from '@/lib/policies'
import { parseInline, parsePolicy } from '@/lib/policy'
import {
  enforceApprovedBeforePublish,
  TESTIMONIAL_PUBLISH_CHECK_ERROR,
} from '@/payload/collections/Testimonials'

function loadPrototypePolicySource(): Record<PolicyKey, string> {
  const filePath = path.resolve(
    process.cwd(),
    'SAMS-canvas-build-1796807497-796e/project/policies-data.js',
  )
  const raw = fs.readFileSync(filePath, 'utf8')
  const marker = 'window.SAMS_POLICY_SOURCE ='
  const idx = raw.indexOf(marker)
  if (idx === -1) {
    throw new Error('Could not find SAMS_POLICY_SOURCE marker in policies-data.js')
  }
  let jsonText = raw.slice(idx + marker.length).trim()
  if (jsonText.endsWith(';')) {
    jsonText = jsonText.slice(0, -1).trim()
  }
  return JSON.parse(jsonText) as Record<PolicyKey, string>
}

describe('legal policies verbatim source and parser', () => {
  it('matches policies-data.js byte for byte across all four documents', () => {
    const proto = loadPrototypePolicySource()
    expect(Object.keys(POLICY_SOURCE).sort()).toEqual(['dpa', 'privacy', 'security', 'terms'])
    for (const key of ['terms', 'privacy', 'dpa', 'security'] as const) {
      expect(POLICY_SOURCE[key]).toBe(proto[key])
    }
  })

  it('registers all four legal routes with trailing slashes', () => {
    expect(POLICIES.map((p) => p.route)).toEqual([
      '/terms-and-conditions/',
      '/privacy-policy/',
      '/data-processing-agreement/',
      '/data-security/',
    ])
  })

  it('parses every policy with expected title, non-empty blocks, and toc entries', () => {
    const expectedTitles: Record<PolicyKey, string> = {
      terms: 'Terms and Conditions',
      privacy: 'Privacy Policy',
      dpa: 'Data Processing Agreement (DPA)',
      security: 'Security',
    }

    for (const key of ['terms', 'privacy', 'dpa', 'security'] as const) {
      const parsed = parsePolicy(POLICY_SOURCE[key])
      expect(parsed.title).toBe(expectedTitles[key])
      expect(parsed.blocks.length).toBeGreaterThan(5)
      expect(parsed.toc.length).toBeGreaterThan(2)

      for (const block of parsed.blocks) {
        if ('items' in block) {
          expect(block.items.length).toBeGreaterThan(0)
          for (const item of block.items) {
            expect(item.segments.length).toBeGreaterThan(0)
          }
        } else {
          expect(block.segments.length).toBeGreaterThan(0)
          const text = block.segments
            .map((s) => (s.kind === 'text' ? s.text : '\n'))
            .join('')
            .replace(/\u00A0/g, ' ')
            .trim()
          expect(text.length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('groups consecutive list items into one list block and separates ul vs ol', () => {
    const parsed = parsePolicy(
      'H1|Test\nLI[UL:top]|One\nLI[UL:top]|Two\nLI[OL:top]|First\nLI[OL:top]|Second',
    )
    expect(parsed.title).toBe('Test')
    expect(parsed.blocks).toHaveLength(2)
    expect(parsed.blocks[0]).toMatchObject({ kind: 'ul' })
    expect(parsed.blocks[1]).toMatchObject({ kind: 'ol' })
    if (parsed.blocks[0].kind === 'ul') {
      expect(parsed.blocks[0].items).toHaveLength(2)
    }
  })

  it('parses inline bold, italic, line breaks, nbsp, and safe vs unsafe links', () => {
    const segs = parseInline(
      'Hello <strong>world</strong> <em>and</em> <strong><em>both</em></strong><br>A&nbsp;B ' +
        '<a href="https://samsglobal.co.uk/about/">ok</a> ' +
        '<a href="javascript:alert(1)">bad</a> ' +
        '<a href="">empty</a>',
    )

    expect(segs).toEqual([
      { kind: 'text', text: 'Hello ', bold: false, italic: false, href: null },
      { kind: 'text', text: 'world', bold: true, italic: false, href: null },
      { kind: 'text', text: ' ', bold: false, italic: false, href: null },
      { kind: 'text', text: 'and', bold: false, italic: true, href: null },
      { kind: 'text', text: ' ', bold: false, italic: false, href: null },
      { kind: 'text', text: 'both', bold: true, italic: true, href: null },
      { kind: 'break' },
      { kind: 'text', text: 'A\u00A0B ', bold: false, italic: false, href: null },
      {
        kind: 'text',
        text: 'ok',
        bold: false,
        italic: false,
        href: 'https://samsglobal.co.uk/about/',
      },
      { kind: 'text', text: ' bad empty', bold: false, italic: false, href: null },
    ])
  })
})

describe('organisations, initials, and testimonial publish gate', () => {
  it('hides organisation logo unless logoRightsConfirmed is true and a media file exists (Q-9)', () => {
    const media = {
      id: 'media-1',
      alt: 'University of Leeds logo',
      url: '/api/media/file/leeds.png',
      width: 255,
      height: 100,
      updatedAt: '',
      createdAt: '',
    }

    const base = {
      id: 'org-1',
      name: 'University of Leeds',
      kind: 'university' as const,
      logo: media,
      website: 'https://leeds.ac.uk',
      description: null,
    }

    expect(toPublicOrganisation({ ...base, logoRightsConfirmed: false }).logo).toBeNull()
    expect(toPublicOrganisation({ ...base, logoRightsConfirmed: null }).logo).toBeNull()
    expect(
      toPublicOrganisation({ ...base, logo: null, logoRightsConfirmed: true }).logo,
    ).toBeNull()
    expect(toPublicOrganisation({ ...base, logoRightsConfirmed: true }).logo).toEqual({
      src: '/api/media/file/leeds.png',
      width: 255,
      height: 100,
      alt: 'University of Leeds logo',
    })
  })

  it('derives initials from first letter of first and last word', () => {
    expect(getInitials('Sham Ghani')).toBe('SG')
    expect(getInitials('Jen Marsden-Lambert')).toBe('JM')
    expect(getInitials('  Hadi   Rahman  ')).toBe('HR')
    expect(getInitials('Cher')).toBe('C')
    expect(getInitials('')).toBe('')
  })

  it('refuses publishing a testimonial in check state and allows drafts or approved', () => {
    const hookArgs = {
      collection: {} as never,
      context: {},
      operation: 'update' as const,
      req: {} as never,
    }

    expect(() =>
      enforceApprovedBeforePublish({
        ...hookArgs,
        data: { _status: 'published', reviewState: 'check' },
        originalDoc: {},
      }),
    ).toThrow(TESTIMONIAL_PUBLISH_CHECK_ERROR)

    expect(() =>
      enforceApprovedBeforePublish({
        ...hookArgs,
        data: { _status: 'published' },
        originalDoc: { reviewState: 'check' },
      }),
    ).toThrow(TESTIMONIAL_PUBLISH_CHECK_ERROR)

    expect(
      enforceApprovedBeforePublish({
        ...hookArgs,
        data: { _status: 'draft', reviewState: 'check' },
        originalDoc: {},
      }),
    ).toEqual({ _status: 'draft', reviewState: 'check' })

    expect(
      enforceApprovedBeforePublish({
        ...hookArgs,
        data: { _status: 'published', reviewState: 'approved' },
        originalDoc: { reviewState: 'check' },
      }),
    ).toEqual({ _status: 'published', reviewState: 'approved' })
  })
})
