import { describe, expect, it } from 'vitest'

import { formatStat, spokenStat } from '@/lib/statistics/format'
import { countUpText } from '@/lib/statistics/count-up'
import { illustrativeNote, statSet, type StatInput } from '@/lib/statistics/set'
import { productSlotKey, SLOT_FULL_MESSAGE, validateSlot } from '@/lib/statistics/slots'

const NOTE =
  'Figures cover seven universities as at November 2026 and exclude the September 2026 recruitment intake.'
const pay = (id: string, value: number, format: string, label: string): StatInput => ({
  id,
  value,
  format,
  label,
  note: NOTE,
  product: 'SAMS Pay',
})

describe('formatStat / spokenStat (FR-ST-6, FR-ST-8)', () => {
  it('formats each format as specified', () => {
    expect(formatStat({ value: 53458, format: 'number' })).toBe('53,458')
    expect(formatStat({ value: 102800000, format: 'gbp-millions' })).toBe('£102.8m')
    expect(formatStat({ value: 1250, format: 'gbp' })).toBe('£1,250')
    expect(formatStat({ value: 89, format: 'percent' })).toBe('89%')
    expect(formatStat({ value: 1234567.6, format: 'number' })).toBe('1,234,568')
  })

  it('spoken forms expand millions only', () => {
    expect(spokenStat({ value: 102800000, format: 'gbp-millions' })).toBe('£102.8 million')
    expect(spokenStat({ value: 53458, format: 'number' })).toBe('53,458')
    expect(spokenStat({ value: 89, format: 'percent' })).toBe('89%')
  })
})

describe('countUpText (spec 20 CF-06c)', () => {
  it.each([
    [53458, 'number', '0', '53,458'],
    [102800000, 'gbp-millions', '£0.0m', '£102.8m'],
    [1250, 'gbp', '£0', '£1,250'],
    [89, 'percent', '0%', '89%'],
  ])('%s as %s runs from %s to %s', (value, format, first, last) => {
    expect(countUpText({ value, format }, 0)).toBe(first)
    expect(countUpText({ value, format }, 1)).toBe(last)
    expect(last).toBe(formatStat({ value, format }))
  })
})

describe('statSet (FR-ST-7, FR-ST-5)', () => {
  it('one product and one note: note once, heading names the product', () => {
    const set = statSet([
      pay('a', 53458, 'number', 'Commission claims recorded'),
      pay('b', 102800000, 'gbp-millions', 'Commission value recorded'),
    ])
    expect(set.heading).toBe('SAMS Pay in numbers')
    expect(set.oneProduct).toBe(true)
    expect(set.sharedNote).toBe(NOTE)
    expect(set.items.map((i) => i.note)).toEqual(['', ''])
    expect(set.items.every((i) => !i.showProduct)).toBe(true)
    expect(set.items[0].full).toBe('53,458 commission claims recorded')
    expect(set.items[1].full).toBe('£102.8 million commission value recorded')
  })

  it('mixed products: each figure carries its own product and note', () => {
    const set = statSet([
      pay('a', 53458, 'number', 'Commission claims recorded'),
      {
        id: 'c',
        value: 12,
        format: 'number',
        label: 'Trips',
        note: 'Other note',
        product: 'SAMS Planner',
      },
    ])
    expect(set.heading).toBe('In numbers')
    expect(set.sharedNote).toBe('')
    expect(set.items.map((i) => [i.product, i.note, i.showProduct])).toEqual([
      ['SAMS Pay', NOTE, true],
      ['SAMS Planner', 'Other note', true],
    ])
  })

  it('one product with different notes: notes per figure, product shown', () => {
    const set = statSet([
      pay('a', 1, 'number', 'A'),
      { ...pay('b', 2, 'number', 'B'), note: 'Different' },
    ])
    expect(set.heading).toBe('SAMS Pay in numbers')
    expect(set.sharedNote).toBe('')
    expect(set.items.map((i) => i.note)).toEqual([NOTE, 'Different'])
  })

  it('keeps illustrative figures and names their products for the note', () => {
    const manage = {
      id: 'm',
      value: 480,
      format: 'number',
      label: 'Agency records managed',
      illustrative: true,
      product: 'SAMS Manage',
    }
    const set = statSet([pay('a', 1, 'number', 'A'), manage])
    expect(set.items.map((i) => i.id)).toEqual(['a', 'm'])
    expect(set.illustrative).toEqual(['SAMS Manage'])
    expect(set.items[1].illustrative).toBe(true)
    expect(set.items[1].full).toMatch(/\(illustrative figure\)$/)
    expect(statSet([pay('a', 1, 'number', 'A')]).illustrative).toEqual([])
  })

  it('words the illustrative note like the prototype', () => {
    expect(illustrativeNote([])).toBe('')
    expect(illustrativeNote(['SAMS Manage'])).toBe('SAMS Manage figures are illustrative.')
    expect(illustrativeNote(['SAMS Manage', 'SAMS Planner', 'SAMS Manage'])).toBe(
      'SAMS Manage and SAMS Planner figures are illustrative.',
    )
    expect(illustrativeNote(['A', 'B', 'C'])).toBe('A, B and C figures are illustrative.')
  })
})

describe('validateSlot (FR-ST-4, FR-ST-5)', () => {
  const ok = { id: 's', label: 'Claims', productId: 'pay', status: 'published' }
  it('accepts published figures of the slot product within the limit', () => {
    expect(validateSlot({ maxItems: 4, productId: 'pay' }, [ok, { ...ok, id: 't' }])).toEqual([])
  })
  it('refuses a fifth figure', () => {
    const five = ['1', '2', '3', '4', '5'].map((id) => ({ ...ok, id }))
    expect(validateSlot({ maxItems: 4 }, five)).toContain(SLOT_FULL_MESSAGE)
  })
  it('refuses another product, unpublished, archived and duplicates', () => {
    expect(
      validateSlot({ maxItems: 4, productId: 'pay' }, [{ ...ok, productId: 'crm' }])[0],
    ).toMatch(/another product/)
    expect(validateSlot({ maxItems: 4 }, [{ ...ok, status: 'draft' }])[0]).toMatch(
      /isn't published/,
    )
    expect(validateSlot({ maxItems: 4 }, [{ ...ok, archived: true }])[0]).toMatch(/archived/)
    expect(validateSlot({ maxItems: 4 }, [{ ...ok, illustrative: true }])).toEqual([])
    expect(validateSlot({ maxItems: 4 }, [ok, ok])[0]).toMatch(/only once/)
  })
  it('maps product keys to slot keys', () => {
    expect(productSlotKey('pay')).toBe('productPay')
    expect(productSlotKey('planner')).toBe('productPlanner')
    expect(productSlotKey('nope')).toBeNull()
  })
})
