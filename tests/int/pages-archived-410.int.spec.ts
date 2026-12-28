import { NextRequest } from 'next/server'
import { describe, expect, it, vi } from 'vitest'

import { GET as goneGet, HEAD as goneHead } from '@/app/(site)/%5Fgone/route'

vi.mock('next/cache', () => ({
  unstable_cache: (fn: unknown) => fn,
}))

import { proxyWithLookup } from '@/proxy'

describe('F6: archived pages return 410 via proxy rewrite to /_gone', () => {
  it('rewrites an archived single-segment slug to /_gone and passes other routes through', async () => {
    const lookup = vi.fn(async () => ['autumn-summit-2025'])

    const archivedReq = new NextRequest('https://samsglobal.co.uk/autumn-summit-2025/')
    const resArchived = await proxyWithLookup(archivedReq, lookup)
    expect(resArchived.headers.get('x-middleware-rewrite')).toBe(
      'https://samsglobal.co.uk/_gone',
    )

    const liveReq = new NextRequest('https://samsglobal.co.uk/spring-showcase/')
    const resLive = await proxyWithLookup(liveReq, lookup)
    expect(resLive.headers.get('x-middleware-rewrite')).toBeNull()

    const nestedReq = new NextRequest('https://samsglobal.co.uk/products/sams-pay/')
    const resNested = await proxyWithLookup(nestedReq, lookup)
    expect(resNested.headers.get('x-middleware-rewrite')).toBeNull()
  })

  it('/_gone route handler responds with HTTP 410 Gone (never 404)', async () => {
    const getRes = goneGet()
    expect(getRes.status).toBe(410)
    const body = await getRes.text()
    expect(body).toContain('archived')
    expect(goneHead().status).toBe(410)
  })
})
