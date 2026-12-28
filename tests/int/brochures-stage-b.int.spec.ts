import { type PayloadRequest } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { readPdfPageCountAndCover } from '@/lib/brochures/renderCover'
import { Brochures } from '@/payload/collections/Brochures'
import { brochureRequestsExport } from '@/payload/endpoints/exportCsv'

function buildMinimalPdf(): Buffer {
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    '4 0 obj\n<< /Length 44 >>\nstream\nBT /F1 18 Tf 72 720 Td (SAMS Global) Tj ET\nendstream\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ]
  const header = '%PDF-1.4\n'
  const offsets: number[] = []
  let body = header
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(body, 'latin1'))
    body += obj
  }
  const xrefPos = Buffer.byteLength(body, 'latin1')
  const xref =
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
    offsets.map((off) => `${String(off).padStart(10, '0')} 00000 n \n`).join('')
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`
  return Buffer.from(body + xref + trailer, 'latin1')
}

describe('B5: PDF cover renderer and validation', () => {
  it('renders page one of a valid PDF to a 640px JPEG and returns pageCount=1', async () => {
    const pdf = buildMinimalPdf()
    const result = await readPdfPageCountAndCover(pdf)

    expect(result.pageCount).toBe(1)
    expect(result.width).toBe(640)
    expect(result.height).toBeGreaterThan(800)
    expect(result.jpegBuffer[0]).toBe(0xff)
    expect(result.jpegBuffer[1]).toBe(0xd8)
  })

  it('rejects non-PDF or corrupt buffers without throwing uncaught noise', async () => {
    await expect(readPdfPageCountAndCover(Buffer.from('not a pdf at all'))).rejects.toThrow(
      /PDF|%PDF-/,
    )
    await expect(readPdfPageCountAndCover(Buffer.from('%PDF-1.4\ncorrupt'))).rejects.toThrow()
  })
})

describe('B6: Brochure cover preference and immutable version switching', () => {
  it('uses pageOneCover when useCoverFromPdf=true and preserves custom cover when false', async () => {
    const syncHook = Brochures.hooks?.beforeChange?.[2]
    expect(syncHook).toBeTypeOf('function')

    const findByID = vi.fn().mockImplementation(async ({ collection, id }) => {
      if (collection === 'brochure-files' && id === 'file-2') {
        return {
          id: 'file-2',
          filename: 'sams-pay-v2.pdf',
          filesize: 250_000,
          pageCount: 16,
          pageOneCover: 'media-auto-2',
        }
      }
      return null
    })

    const baseReq = {
      context: { skipBrochureDiskCheck: true },
      payload: { findByID },
      user: { id: 'user-1' },
    } as unknown as PayloadRequest

    // Case 1: auto cover enabled
    const autoData = (await syncHook!({
      collection: Brochures as never,
      context: baseReq.context,
      data: {
        title: 'SAMS Pay',
        file: 'file-2',
        useCoverFromPdf: true,
        cover: 'media-old',
        _status: 'draft',
      },
      operation: 'update',
      originalDoc: { id: 'br-1' },
      req: { ...baseReq, context: { skipBrochureDiskCheck: true } },
    })) as Record<string, unknown>

    expect(autoData.pageCount).toBe(16)
    expect(autoData.pageOneCover).toBe('media-auto-2')
    expect(autoData.cover).toBe('media-auto-2')

    // Case 2: custom cover selected (useCoverFromPdf=false) stays intact on PDF replacement
    const customData = (await syncHook!({
      collection: Brochures as never,
      context: { skipBrochureDiskCheck: true },
      data: {
        title: 'SAMS Pay',
        file: 'file-2',
        useCoverFromPdf: false,
        cover: 'media-custom',
        _status: 'draft',
      },
      operation: 'update',
      originalDoc: { id: 'br-1' },
      req: { ...baseReq, context: { skipBrochureDiskCheck: true } },
    })) as Record<string, unknown>

    expect(customData.pageOneCover).toBe('media-auto-2')
    expect(customData.cover).toBe('media-custom')
  })

  it('bumps version n -> n+1 when replacing published PDF and stores both versions in brochure-versions', async () => {
    const syncHook = Brochures.hooks?.beforeChange?.[2]
    const recordHook = Brochures.hooks?.afterChange?.[1]
    expect(syncHook).toBeTypeOf('function')
    expect(recordHook).toBeTypeOf('function')

    const createdVersions: Record<string, unknown>[] = []

    const findByID = vi.fn().mockImplementation(async ({ collection, id }) => {
      if (collection === 'brochure-files' && id === 'file-2') {
        return {
          id: 'file-2',
          filename: 'sams-pay-v2.pdf',
          filesize: 310_000,
          pageCount: 18,
          pageOneCover: 'media-auto-2',
        }
      }
      if (collection === 'brochures' && id === 'br-1') {
        return {
          id: 'br-1',
          file: 'file-1',
          version: 1,
          pageCount: 15,
          _status: 'published',
        }
      }
      return null
    })

    const find = vi.fn().mockResolvedValue({ docs: [] })
    const create = vi.fn().mockImplementation(async ({ data }) => {
      createdVersions.push(data)
      return { id: `bv-${createdVersions.length}`, ...data }
    })

    const sharedContext: Record<string, unknown> = { skipBrochureDiskCheck: true }
    const req = {
      context: sharedContext,
      payload: { findByID, find, create },
      user: { id: 'user-1' },
    } as unknown as PayloadRequest

    const updated = (await syncHook!({
      collection: Brochures as never,
      context: sharedContext,
      data: {
        title: 'SAMS Pay',
        slug: 'sams-pay',
        file: 'file-2',
        version: 1,
        _status: 'published',
      },
      operation: 'update',
      originalDoc: { id: 'br-1', file: 'file-1', version: 1, _status: 'published' },
      req,
    })) as Record<string, unknown>

    expect(updated.version).toBe(2)

    await recordHook!({
      collection: Brochures as never,
      context: sharedContext,
      data: updated,
      doc: { id: 'br-1', ...updated },
      operation: 'update',
      previousDoc: { id: 'br-1', file: 'file-1', version: 1 },
      req,
    })

    expect(createdVersions).toHaveLength(2)
    expect(createdVersions.map((v) => v.version)).toEqual([1, 2])
    expect(createdVersions[0]?.file).toBe('file-1')
    expect(createdVersions[1]?.file).toBe('file-2')
  })
})

describe('B7: brochureRequestsExport permission and brochure filter', () => {
  it('returns 403 when user lacks brochureRequests.export and filters by ?brochure=<uuid> when permitted', async () => {
    const brochureUuid = '11111111-1111-4111-8111-111111111111'

    const deniedReq = {
      searchParams: new URLSearchParams(`brochure=${brochureUuid}`),
      context: {},
      user: {
        id: 'u-1',
        collection: 'users',
        accountStatus: 'active',
        role: { id: 'r-ed', fullAccess: false, permissions: ['brochures.edit'] },
        extraPermissions: ['brochureRequests.view'],
      },
      payload: {
        findByID: vi.fn().mockResolvedValue({
          id: 'u-1',
          accountStatus: 'active',
          role: { id: 'r-ed', fullAccess: false, permissions: ['brochures.edit'] },
          extraPermissions: ['brochureRequests.view'],
        }),
      },
    } as unknown as PayloadRequest

    await expect(brochureRequestsExport.handler(deniedReq)).rejects.toMatchObject({
      status: 403,
    })

    const findMock = vi.fn().mockResolvedValue({
      docs: [
        {
          id: 'req-1',
          createdAt: '2026-12-18T10:00:00.000Z',
          brochure: { id: brochureUuid, title: 'SAMS Pay brochure' },
          slug: 'sams-pay',
          version: 1,
          name: 'Alex Sample',
          email: 'alex@example.ac.uk',
          organisation: 'Example University',
          jobTitle: 'Director',
          consent: true,
        },
      ],
    })
    const createMock = vi.fn().mockResolvedValue({ id: 'aud-1' })

    const allowedReq = {
      searchParams: new URLSearchParams(`brochure=${brochureUuid}`),
      context: {},
      user: {
        id: 'u-2',
        collection: 'users',
        email: 'editor@sams.local',
        accountStatus: 'active',
        role: { id: 'r-ed', fullAccess: false, permissions: [] },
        extraPermissions: ['brochureRequests.view', 'brochureRequests.export'],
      },
      payload: {
        findByID: vi.fn().mockImplementation(async ({ collection }) => {
          if (collection === 'brochures') {
            return { id: brochureUuid, title: 'SAMS Pay brochure' }
          }
          return {
            id: 'u-2',
            email: 'editor@sams.local',
            accountStatus: 'active',
            role: { id: 'r-ed', fullAccess: false, permissions: [] },
            extraPermissions: ['brochureRequests.view', 'brochureRequests.export'],
          }
        }),
        find: findMock,
        create: createMock,
      },
    } as unknown as PayloadRequest

    const response = await brochureRequestsExport.handler(allowedReq)
    expect(response.status).toBe(200)
    expect(findMock).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'brochure-requests',
        where: { and: [{ brochure: { equals: brochureUuid } }] },
      }),
    )
    const csv = await response.text()
    expect(csv).toContain('sams-pay')
    expect(csv).toContain('alex@example.ac.uk')
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'audit-log',
      }),
    )
  })
})
