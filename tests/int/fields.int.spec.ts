import { describe, expect, it } from 'vitest'

import { validateHexColour } from '@/payload/fields/hexColour'
import { validateCropNumber, validateHeroButtonPair, validateLabelHrefPair } from '@/payload/fields/hero'
import { validateHref } from '@/payload/fields/href'
import { institutionsContentTab } from '@/payload/fields/institutionsContent'
import { agenciesContentTab } from '@/payload/fields/agenciesContent'
import { validateNoBracketHint } from '@/payload/fields/noBracketHint'
import { productPageFields } from '@/payload/fields/productPage'

describe('href field validator (FR-PB-12, FR-SE-4)', () => {
  it('accepts allowed schemes and internal routes', () => {
    expect(validateHref('https://www.linkedin.com/company/sams-global/')).toBe(true)
    expect(validateHref('mailto:contact@samsglobal.co.uk')).toBe(true)
    expect(validateHref('tel:+441142725444')).toBe(true)
    expect(validateHref('#our-partners')).toBe(true)
    expect(validateHref('/institutions')).toBe(true)
    expect(validateHref('/contact?type=enquiry')).toBe(true)
    expect(validateHref('/about#our-partners')).toBe(true)
    expect(validateHref('/')).toBe(true)
  })

  it('rejects disallowed protocols and protocol-relative paths', () => {
    expect(validateHref('javascript:alert(1)')).not.toBe(true)
    expect(validateHref('ftp://example.com')).not.toBe(true)
    expect(validateHref('http://example.com')).not.toBe(true)
    expect(validateHref('data:text/html,<script>alert(1)</script>')).not.toBe(true)
    expect(validateHref('//evil.com/path')).not.toBe(true)
    expect(validateHref('about')).not.toBe(true)
  })

  it('enforces trailing slash when trailingSlash option is enabled', () => {
    expect(validateHref('/terms-and-conditions/', { trailingSlash: true })).toBe(true)
    expect(validateHref('/privacy-policy/?ref=footer', { trailingSlash: true })).toBe(true)
    expect(validateHref('/terms-and-conditions', { trailingSlash: true })).not.toBe(true)
    expect(validateHref('/privacy-policy?ref=footer', { trailingSlash: true })).not.toBe(true)
  })

  it('enforces tel: only when telOnly option is enabled', () => {
    expect(validateHref('tel:+441142725444', { telOnly: true })).toBe(true)
    expect(validateHref('https://example.com', { telOnly: true })).not.toBe(true)
    expect(validateHref('/contact', { telOnly: true })).not.toBe(true)
  })
})

describe('href field validator, httpsOnly (social links)', () => {
  it('accepts only https:// when httpsOnly is enabled', () => {
    expect(validateHref('https://www.youtube.com/@SAMSGlobalSolutions', { httpsOnly: true })).toBe(true)
    expect(validateHref('/about', { httpsOnly: true })).not.toBe(true)
    expect(validateHref('mailto:contact@samsglobal.co.uk', { httpsOnly: true })).not.toBe(true)
    expect(validateHref('#top', { httpsOnly: true })).not.toBe(true)
  })
})

describe('hexColour field validator', () => {
  it('accepts uppercase 6-digit hex values and rejects invalid values', () => {
    expect(validateHexColour('#1F70B7')).toBe(true)
    expect(validateHexColour('#FFFFFF')).toBe(true)
    expect(validateHexColour('#1f70b7')).not.toBe(true)
    expect(validateHexColour('#FFF')).not.toBe(true)
    expect(validateHexColour('red')).not.toBe(true)
  })
})

describe('hero field validators', () => {
  it('accepts empty or complete button pairs and rejects partial pairs', () => {
    expect(validateHeroButtonPair(undefined, 'Primary button')).toBe(true)
    expect(validateHeroButtonPair({ label: '', href: '' }, 'Primary button')).toBe(true)
    expect(
      validateHeroButtonPair({ label: 'Book a demo', href: '/book-a-demo' }, 'Primary button'),
    ).toBe(true)

    const missingHref = validateHeroButtonPair({ label: 'Book a demo', href: '' }, 'Primary button')
    expect(missingHref).toBeTypeOf('string')
    expect(missingHref).toContain('Primary button')

    const missingLabel = validateHeroButtonPair(
      { label: '   ', href: '/book-a-demo' },
      'Secondary button',
    )
    expect(missingLabel).toBeTypeOf('string')
    expect(missingLabel).toContain('Secondary button')
  })

  it('validates crop coordinates (0-100) and zoom (1-2)', () => {
    expect(validateCropNumber(0, 0, 100, 'Crop X')).toBe(true)
    expect(validateCropNumber(50, 0, 100, 'Crop X')).toBe(true)
    expect(validateCropNumber(100, 0, 100, 'Crop Y')).toBe(true)
    expect(validateCropNumber(-1, 0, 100, 'Crop X')).not.toBe(true)
    expect(validateCropNumber(101, 0, 100, 'Crop Y')).not.toBe(true)

    expect(validateCropNumber(1, 1, 2, 'Zoom')).toBe(true)
    expect(validateCropNumber(1.5, 1, 2, 'Zoom')).toBe(true)
    expect(validateCropNumber(2, 1, 2, 'Zoom')).toBe(true)
    expect(validateCropNumber(0.95, 1, 2, 'Zoom')).not.toBe(true)
    expect(validateCropNumber(2.05, 1, 2, 'Zoom')).not.toBe(true)
  })
})

describe('productPageFields schema constraints', () => {
  it('caps getting started steps at min 1 / max 3 and gates flow fields on style=flow', () => {
    const startGroup = productPageFields.find(
      (field) => field.type === 'group' && 'name' in field && field.name === 'start',
    )
    expect(startGroup && startGroup.type === 'group').toBe(true)
    if (!startGroup || startGroup.type !== 'group') return

    const startSteps = startGroup.fields.find(
      (field) => field.type === 'array' && field.name === 'steps',
    )
    expect(startSteps && startSteps.type === 'array').toBe(true)
    if (!startSteps || startSteps.type !== 'array') return

    expect(startSteps.minRows).toBe(1)
    expect(startSteps.maxRows).toBe(3)

    const howGroup = productPageFields.find(
      (field) => field.type === 'group' && 'name' in field && field.name === 'how',
    )
    expect(howGroup && howGroup.type === 'group').toBe(true)
    if (!howGroup || howGroup.type !== 'group') return

    const howSteps = howGroup.fields.find((f) => 'name' in f && f.name === 'steps')
    const howFlow = howGroup.fields.find((f) => 'name' in f && f.name === 'flow')
    const stepsCondition = howSteps?.admin?.condition
    const flowCondition = howFlow?.admin?.condition

    expect(stepsCondition?.({}, { style: 'steps' }, {} as never)).toBe(true)
    expect(stepsCondition?.({}, { style: 'flow' }, {} as never)).toBe(false)
    expect(flowCondition?.({}, { style: 'flow' }, {} as never)).toBe(true)
    expect(flowCondition?.({}, { style: 'steps' }, {} as never)).toBe(false)
  })
})

describe('noBracketHint field validator (FR-PB-8)', () => {
  it('rejects a line that is only a bracketed hint', () => {
    expect(validateNoBracketHint('[CONFIRM DEMO FORMAT]')).not.toBe(true)
    expect(validateNoBracketHint('  [Session title]  ')).not.toBe(true)
    expect(validateNoBracketHint('[]')).not.toBe(true)
  })

  it('allows inline brackets inside a line of text', () => {
    expect(validateNoBracketHint('See it [live]')).toBe(true)
    expect(validateNoBracketHint('A walkthrough tailored to your team.')).toBe(true)
    expect(validateNoBracketHint('')).toBe(true)
    expect(validateNoBracketHint(null)).toBe(true)
  })

  it('checks every line in multi-line text', () => {
    expect(
      validateNoBracketHint('A walkthrough tailored to your team.\n[CONFIRM DEMO FORMAT]'),
    ).not.toBe(true)
    expect(
      validateNoBracketHint('First line [note]\nSecond line with details'),
    ).toBe(true)
  })
})

describe('required on custom validators', () => {
  it('rejects empty values only when required', () => {
    expect(validateNoBracketHint('', { required: true })).not.toBe(true)
    expect(validateNoBracketHint('   ', { required: true })).not.toBe(true)
    expect(validateNoBracketHint('', { required: false })).toBe(true)
    expect(validateNoBracketHint('Text', { required: true })).toBe(true)
    expect(validateHref('', { required: true })).not.toBe(true)
    expect(validateHref(undefined, {})).toBe(true)
    expect(validateHexColour(null, { required: true })).not.toBe(true)
    expect(validateHexColour('', {})).toBe(true)
  })
})

describe('audience content tabs and pair validation (07-audience-pages)', () => {
  it('gates institutions and agencies tabs by site-page key', () => {
    const instCond = institutionsContentTab.admin?.condition
    const agCond = agenciesContentTab.admin?.condition

    expect(instCond?.({ key: 'institutions' }, {}, {} as never)).toBe(true)
    expect(instCond?.({ key: 'agencies' }, {}, {} as never)).toBe(false)
    expect(instCond?.({ key: 'home' }, {}, {} as never)).toBe(false)

    expect(agCond?.({ key: 'agencies' }, {}, {} as never)).toBe(true)
    expect(agCond?.({ key: 'institutions' }, {}, {} as never)).toBe(false)
    expect(agCond?.({ key: 'home' }, {}, {} as never)).toBe(false)
  })

  it('validates label/href pairs as both-or-neither', () => {
    expect(validateLabelHrefPair({}, 'linkLabel', 'href', 'Programme link')).toBe(true)
    expect(
      validateLabelHrefPair(
        { linkLabel: 'Explore', href: '/agent-maturity-programme/' },
        'linkLabel',
        'href',
        'Programme link',
      ),
    ).toBe(true)
    expect(
      validateLabelHrefPair({ linkLabel: 'Explore', href: '' }, 'linkLabel', 'href', 'Programme link'),
    ).not.toBe(true)
    expect(
      validateLabelHrefPair(
        { linkLabel: '', href: '/agent-maturity-programme/' },
        'linkLabel',
        'href',
        'Programme link',
      ),
    ).not.toBe(true)
  })
})
