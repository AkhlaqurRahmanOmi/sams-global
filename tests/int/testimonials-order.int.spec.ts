import { describe, expect, it, vi } from 'vitest'

import { sortQuotesByOrder, type PublicQuote } from '@/lib/testimonials'
import { TestimonialOrder } from '@/payload/globals/TestimonialOrder'
import { TESTIMONIALS_CACHE_TAG } from '@/payload/hooks/revalidateTag'

const revalidateTagMock = vi.fn()
vi.mock('next/cache', () => ({
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
  unstable_cache: (fn: unknown) => fn,
}))

function makeQuote(id: string, name: string): PublicQuote {
  return {
    id,
    quote: `Quote from ${name}`,
    organisation: {
      id: `org-${id}`,
      name,
      kind: 'university',
      logo: null,
      website: null,
      description: null,
    },
    productName: 'SAMS Pay',
    productSlug: 'sams-pay',
  }
}

describe('B8: Testimonial order global and public sorting', () => {
  it('reorders published quotes by published order IDs and appends unlisted quotes', () => {
    const q1 = makeQuote('t-1', 'Alpha University')
    const q2 = makeQuote('t-2', 'Beta University')
    const q3 = makeQuote('t-3', 'Gamma College')

    const ordered = sortQuotesByOrder([q1, q2, q3], ['t-3', 't-1'])
    expect(ordered.map((q) => q.id)).toEqual(['t-3', 't-1', 't-2'])
  })

  it('revalidates testimonials cache only when TestimonialOrder is published, not when draft is saved', async () => {
    revalidateTagMock.mockClear()
    const afterChange = TestimonialOrder.hooks?.afterChange?.[0]
    expect(afterChange).toBeTypeOf('function')

    await afterChange!({
      doc: { id: 'order-1', _status: 'draft', order: ['t-2', 't-1'] },
      previousDoc: { id: 'order-1', _status: 'published', order: ['t-1', 't-2'] },
      global: TestimonialOrder as never,
      context: {},
      req: { context: {}, payload: {} } as never,
      data: {},
    })

    expect(revalidateTagMock).not.toHaveBeenCalled()

    await afterChange!({
      doc: { id: 'order-1', _status: 'published', order: ['t-2', 't-1'] },
      previousDoc: { id: 'order-1', _status: 'draft', order: ['t-2', 't-1'] },
      global: TestimonialOrder as never,
      context: {},
      req: { context: {}, payload: {} } as never,
      data: {},
    })

    expect(revalidateTagMock).toHaveBeenCalledWith(TESTIMONIALS_CACHE_TAG, { expire: 0 })
  })

  it('blocks users without pages.publish from publishing TestimonialOrder', async () => {
    const beforeChange = TestimonialOrder.hooks?.beforeChange?.[0]
    expect(beforeChange).toBeTypeOf('function')

    await expect(
      beforeChange!({
        data: { order: ['t-2', 't-1'], _status: 'published' },
        global: TestimonialOrder as never,
        originalDoc: { order: ['t-1', 't-2'], _status: 'published' },
        context: {},
        req: {
          user: {
            id: 'u-ed',
            collection: 'users',
            accountStatus: 'active',
            role: { fullAccess: false, permissions: [] },
            extraPermissions: ['pages.edit'],
          },
          context: {},
          query: {},
        } as never,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })
})
