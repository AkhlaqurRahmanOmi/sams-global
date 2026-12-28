import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import type { NextRequest } from 'next/server'

import { verifyDownloadToken } from '@/lib/brochures/token'
import { getPayloadClient } from '@/lib/payload'
import type { BrochureFile } from '@/payload-types'

export const dynamic = 'force-dynamic'

const STORAGE_DIR = path.resolve(process.cwd(), 'storage/brochures')

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function htmlError(status: number, title: string, bodyHtml: string): Response {
  const html = `<!doctype html>
<html lang="en-GB">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)} — SAMS Global</title></head>
<body style="font-family:system-ui,sans-serif;max-width:600px;margin:64px auto;padding:0 20px;line-height:1.6">
  <h1>${escapeHtml(title)}</h1>
  ${bodyHtml}
</body>
</html>`

  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params
  const normalizedSlug = slug.trim().toLowerCase()
  const token = request.nextUrl.searchParams.get('token')
  const secret = process.env.PAYLOAD_SECRET ?? ''

  const verified = verifyDownloadToken(token, normalizedSlug, secret)
  const backUrl = `/brochures/${encodeURIComponent(normalizedSlug)}/`

  if (!verified.ok) {
    const message =
      verified.reason === 'expired'
        ? 'This download link has expired. Return to the brochure page to request a fresh link.'
        : 'This download link is not valid. Return to the brochure page to request the PDF.'

    return htmlError(
      403,
      'Download link unavailable',
      `<p>${escapeHtml(message)}</p><p><a href="${escapeHtml(backUrl)}">Return to brochure page</a></p>`,
    )
  }

  const payload = await getPayloadClient()
  const { requestId } = verified.payload

  try {
    const requestDoc = await payload.findByID({
      collection: 'brochure-requests',
      id: requestId,
      depth: 0,
      overrideAccess: true,
    })

    if (!requestDoc || requestDoc.slug !== normalizedSlug) {
      return htmlError(
        403,
        'Download link unavailable',
        `<p>This download link does not match the requested brochure.</p><p><a href="${escapeHtml(backUrl)}">Return to brochure page</a></p>`,
      )
    }
  } catch {
    return htmlError(
      403,
      'Download link unavailable',
      `<p>This download link is not valid.</p><p><a href="${escapeHtml(backUrl)}">Return to brochure page</a></p>`,
    )
  }

  const brochureRes = await payload.find({
    collection: 'brochures',
    depth: 1,
    draft: false,
    limit: 1,
    overrideAccess: true,
    where: {
      and: [{ slug: { equals: normalizedSlug } }, { _status: { equals: 'published' } }],
    },
  })

  const brochure = brochureRes.docs[0]
  const fileDoc =
    brochure?.file && typeof brochure.file !== 'string' ? (brochure.file as BrochureFile) : null

  const filename = fileDoc?.filename?.trim()
  const safeBasename = filename ? path.basename(filename) : ''
  const filePath = safeBasename ? path.resolve(STORAGE_DIR, safeBasename) : ''

  if (!brochure || !filePath || !filePath.startsWith(`${STORAGE_DIR}${path.sep}`)) {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    const contactEmail = settings?.email?.trim() || 'contact@samsglobal.co.uk'
    payload.logger.error(
      { slug: normalizedSlug, requestId },
      'Brochure PDF missing from published record',
    )
    return htmlError(
      410,
      'Brochure file unavailable',
      `<p>We could not locate this brochure PDF. Please contact us at <a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a> and we will send it directly.</p>`,
    )
  }

  try {
    const fileStats = await stat(filePath)
    if (!fileStats.isFile()) {
      throw new Error('Not a regular file')
    }

    const nodeStream = createReadStream(filePath)
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>
    const downloadName = safeBasename.replace(/["\r\n]/g, '')

    return new Response(webStream, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${downloadName}"`,
        'Content-Length': String(fileStats.size),
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
      },
    })
  } catch (err) {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    const contactEmail = settings?.email?.trim() || 'contact@samsglobal.co.uk'
    payload.logger.error(
      { err, slug: normalizedSlug, requestId },
      'Brochure PDF unreadable on disk',
    )
    return htmlError(
      410,
      'Brochure file unavailable',
      `<p>We could not read this brochure PDF right now. Please contact us at <a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a> and we will send it directly.</p>`,
    )
  }
}
