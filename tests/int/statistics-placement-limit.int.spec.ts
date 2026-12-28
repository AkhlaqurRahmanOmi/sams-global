import type { Field } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { SLOT_FULL_MESSAGE } from '@/lib/statistics/slots'
import { PlacementSlots } from '@/payload/collections/PlacementSlots'

/**
 * Spec 19 C4: the Website statistics screen caps "Add to section" at the slot limit, but the real check
 * is the `statistics` field's server `validate` on `placement-slots` (FR-ST-4). It runs on every
 * publish through the REST API the screen calls, so a crafted request over the limit is refused.
 */
const statisticsField = PlacementSlots.fields.find(
  (f: Field) => 'name' in f && f.name === 'statistics',
) as unknown as { validate: ValidateFn }

type ValidateFn = (value: unknown, options: Record<string, unknown>) => Promise<true | string>
const validate = statisticsField.validate

function reqWith(ids: string[], productId = 'p-pay') {
  return {
    payload: {
      find: vi.fn(async () => ({
        docs: ids.map((id) => ({
          id,
          label: `Figure ${id}`,
          product: productId,
          _status: 'published',
          archived: false,
          illustrative: false,
        })),
      })),
    },
  }
}

describe('C4: placement slot limit is enforced on the server', () => {
  it('refuses more figures than the slot holds', async () => {
    const ids = ['a', 'b', 'c']
    const result = await validate(ids, {
      req: reqWith(ids),
      siblingData: { maxItems: 2, product: 'p-pay' },
    })
    expect(result).toContain(SLOT_FULL_MESSAGE)
  })

  it('accepts a list within the limit', async () => {
    const ids = ['a', 'b']
    const result = await validate(ids, {
      req: reqWith(ids),
      siblingData: { maxItems: 2, product: 'p-pay' },
    })
    expect(result).toBe(true)
  })

  it('refuses a figure from another product in a product slot', async () => {
    const ids = ['a']
    const result = await validate(ids, {
      req: reqWith(ids, 'p-crm'),
      siblingData: { maxItems: 4, product: 'p-pay' },
    })
    expect(result).toMatch(/another product/)
  })
})
