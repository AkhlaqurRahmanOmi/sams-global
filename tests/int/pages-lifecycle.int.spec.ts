import { type Payload, type PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { Pages } from '@/payload/collections/Pages'
import {
  archivePageHandler,
  createReplacementHandler,
  publishReplacementHandler,
  removeDraftPageHandler,
  restorePageHandler,
} from '@/payload/endpoints/pagesLifecycle'

function req(overrides: Record<string, unknown> = {}): PayloadRequest {
  return {
    context: {},
    headers: new Headers(),
    routeParams: { id: 'page-1' },
    json: async () => ({}),
    payload: {},
    ...overrides,
  } as unknown as PayloadRequest
}

const ADMIN = {
  id: 'u-admin',
  email: 'admin@sams-admin.com',
  collection: 'users',
  accountStatus: 'active',
  role: { id: 'r1', fullAccess: true, permissions: [] },
}

const EDITOR = {
  id: 'u-ed',
  email: 'editor@sams-admin.com',
  collection: 'users',
  accountStatus: 'active',
  role: { id: 'r2', fullAccess: false, permissions: ['pages.edit'] },
}

const PUBLISHER = {
  id: 'u-pub',
  email: 'pub@sams-admin.com',
  collection: 'users',
  accountStatus: 'active',
  role: { id: 'r3', fullAccess: false, permissions: ['pages.publish'] },
}

describe('F3 & F4: pages lifecycle endpoints, permissions, replacement publish, and built-in guards', () => {
  it('refuses built-in pages and enforces administrator-only access (403 for non-admins)', async () => {
    for (const user of [EDITOR, PUBLISHER, null]) {
      await expect(removeDraftPageHandler(req({ user }))).rejects.toThrow(/administrator/i)
      await expect(archivePageHandler(req({ user }))).rejects.toThrow(/administrator/i)
      await expect(restorePageHandler(req({ user }))).rejects.toThrow(/administrator/i)
      await expect(createReplacementHandler(req({ user }))).rejects.toThrow(/administrator/i)
      await expect(publishReplacementHandler(req({ user }))).rejects.toThrow(/administrator/i)
    }

    await expect(
      removeDraftPageHandler(
        req({
          user: ADMIN,
          routeParams: { id: 'builtin:about' },
        }),
      ),
    ).rejects.toThrow(/built-in/i)
  })

  it('returns 409 on remove-draft if everPublished, and deletes untouched drafts cleanly', async () => {
    const deleteMock = vi.fn().mockResolvedValue({})
    const everPubPayload = {
      findByID: vi.fn().mockResolvedValue({
        id: 'p-1',
        slug: 'old-event',
        title: 'Old Event',
        _status: 'draft',
        everPublished: true,
      }),
      delete: deleteMock,
    } as unknown as Payload

    let thrownStatus: number | undefined
    try {
      await removeDraftPageHandler(req({ user: ADMIN, payload: everPubPayload }))
    } catch (e) {
      thrownStatus = (e as { status?: number }).status
    }
    expect(thrownStatus).toBe(409)
    expect(deleteMock).not.toHaveBeenCalled()

    const freshDraftPayload = {
      findByID: vi.fn().mockResolvedValue({
        id: 'p-2',
        slug: 'new-draft',
        title: 'New Draft',
        _status: 'draft',
        everPublished: false,
      }),
      delete: deleteMock,
    } as unknown as Payload
    const okRes = await removeDraftPageHandler(
      req({ user: ADMIN, routeParams: { id: 'p-2' }, payload: freshDraftPayload }),
    )
    expect(okRes.status).toBe(200)
    expect(deleteMock).toHaveBeenCalledWith(expect.objectContaining({ id: 'p-2' }))
  })

  it('archives and restores published pages with audit entries', async () => {
    const audits: Array<Record<string, unknown>> = []
    const updateMock = vi.fn().mockImplementation(async ({ data }) => ({ id: 'p-1', ...data }))
    const payload = {
      findByID: vi.fn().mockResolvedValue({
        id: 'p-1',
        slug: 'summit-2026',
        title: 'Summit 2026',
        _status: 'published',
      }),
      update: updateMock,
      create: vi.fn(async ({ collection, data }) => {
        if (collection === 'audit-log') audits.push(data)
        return { id: 'aud-1', ...data }
      }),
    } as unknown as Payload

    const archRes = await archivePageHandler(req({ user: ADMIN, payload }))
    expect(archRes.status).toBe(200)
    expect(updateMock.mock.calls[0]![0].data.archived).toBe(true)

    const restRes = await restorePageHandler(req({ user: ADMIN, payload }))
    expect(restRes.status).toBe(200)
    expect(updateMock.mock.calls[1]![0].data.archived).toBe(false)

    expect(audits.map((a) => a.action)).toEqual(['archive', 'restore'])
  })

  it('lets editors edit replacement drafts but blocks publishing, and copies replacement onto original keeping ID & slug', async () => {
    // Editor with pages.edit can update draft on replacement, but cannot publish
    const canEditDraft = await Pages.access!.update!({
      req: req({ user: EDITOR }),
      data: { _status: 'draft' },
    })
    const canPublishDirect = await Pages.access!.update!({
      req: req({ user: EDITOR }),
      data: { _status: 'published' },
    })
    expect(canEditDraft).toBe(true)
    expect(canPublishDirect).toBe(false)

    // Create replacement creates non-routable draft referencing original
    const createdDocs: Array<Record<string, unknown>> = []
    const createRepPayload = {
      findByID: vi.fn().mockResolvedValue({
        id: 'orig-1',
        slug: 'summit',
        title: 'Summit',
        _status: 'published',
      }),
      find: vi.fn().mockResolvedValue({ docs: [] }),
      create: vi.fn(async ({ collection, data }) => {
        createdDocs.push({ collection, data })
        return { id: collection === 'pages' ? 'rep-1' : 'aud-1', ...data }
      }),
    } as unknown as Payload

    const createRes = await createReplacementHandler(
      req({
        user: ADMIN,
        routeParams: { id: 'orig-1' },
        payload: createRepPayload,
        json: async () => ({ starter: 'event' }),
      }),
    )
    expect(createRes.status).toBe(201)
    const createdPage = createdDocs.find((d) => d.collection === 'pages')!.data as Record<string, unknown>
    expect(createdPage.replacementOf).toBe('orig-1')
    expect(String(createdPage.slug)).toMatch(/^__replace-orig-1/)

    // Publish replacement copies fields into orig-1, clears archived, keeps orig slug, deletes rep-1
    const updateMock = vi.fn().mockImplementation(async ({ id, data }) => ({ id, ...data }))
    const deleteMock = vi.fn().mockResolvedValue({})
    const audits: Array<Record<string, unknown>> = []
    const pubPayload = {
      findByID: vi.fn(async ({ id }) => {
        if (id === 'rep-1') {
          return {
            id: 'rep-1',
            replacementOf: 'orig-1',
            title: 'Summit 2027 Refresh',
            slug: '__replace-orig-1-123',
            starter: 'launch',
            inNav: true,
            navLabel: 'Summit',
            hero: { headline: 'New Headline' },
            sections: [{ id: 's1', layout: 'full', bg: 'white' }],
          }
        }
        return {
          id: 'orig-1',
          slug: 'summit',
          title: 'Summit 2026',
          archived: true,
        }
      }),
      update: updateMock,
      delete: deleteMock,
      create: vi.fn(async ({ collection, data }) => {
        if (collection === 'audit-log') audits.push(data)
        return { id: 'aud-pub', ...data }
      }),
    } as unknown as Payload

    const pubRes = await publishReplacementHandler(
      req({ user: ADMIN, routeParams: { id: 'rep-1' }, payload: pubPayload }),
    )
    expect(pubRes.status).toBe(200)
    expect(await pubRes.json()).toEqual({ ok: true, id: 'orig-1', slug: 'summit' })
    expect(updateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'orig-1',
        data: expect.objectContaining({
          title: 'Summit 2027 Refresh',
          archived: false,
          everPublished: true,
          _status: 'published',
        }),
      }),
    )
    expect(deleteMock).toHaveBeenCalledWith(expect.objectContaining({ id: 'rep-1' }))
    expect(audits[0]?.action).toBe('publish')
  })
})
