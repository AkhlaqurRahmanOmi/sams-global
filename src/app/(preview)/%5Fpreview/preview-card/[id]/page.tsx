import type { Metadata } from 'next'

import { requirePreviewOrNotFound } from '@/app/(preview)/_lib/guard'
import { getPayloadClient } from '@/lib/payload'
import type { PublicPreviewCard } from '@/lib/preview-cards-data'
import { resolveCardHref } from '@/lib/preview-cards-data'
import type { PreviewCard as PreviewCardDoc } from '@/payload-types'

import { PreviewCardFrameClient } from './PreviewCardFrameClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Preview card — SAMS Global',
  robots: { index: false, follow: false },
}

export default async function PreviewCardPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePreviewOrNotFound('homepage.edit')

  const { id } = await params
  let initial: PublicPreviewCard = {
    id: id === 'new' ? 'new-card' : id,
    eyebrow: null,
    title: 'Preview card',
    subtitle: null,
    details: [],
    body: null,
    image: null,
    crop: { x: 50, y: 50, zoom: 1 },
    buttonLabel: 'Learn more',
    href: '#',
    external: false,
  }

  if (id !== 'new') {
    const payload = await getPayloadClient()
    const doc = (await payload
      .findByID({
        collection: 'preview-cards',
        id,
        depth: 2,
        draft: true,
        overrideAccess: true,
      })
      .catch(() => null)) as PreviewCardDoc | null

    if (doc) {
      const dest = resolveCardHref(doc) ?? { href: '#', external: false }
      const media = doc.image && typeof doc.image === 'object' ? doc.image : null
      const url = media?.sizes?.large?.url ?? media?.url ?? null
      const cropRec = (doc.crop ?? {}) as { x?: number | null; y?: number | null; zoom?: number | null }
      const subtitleVal = (doc as unknown as { subtitle?: string | null }).subtitle
      initial = {
        id: doc.id,
        eyebrow: doc.eyebrow?.trim() || null,
        title: doc.title || 'Preview card',
        subtitle: typeof subtitleVal === 'string' && subtitleVal.trim() ? subtitleVal.trim() : null,
        details: String(doc.details ?? '')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        body: doc.body ?? null,
        image: url
          ? {
              src: url.replace(/\/+$/, ''),
              width: media?.sizes?.large?.width ?? media?.width ?? 1440,
              height: media?.sizes?.large?.height ?? media?.height ?? 960,
              alt: media?.alt?.trim() || doc.title || 'Preview photo',
            }
          : null,
        crop: {
          x: typeof cropRec.x === 'number' ? cropRec.x : 50,
          y: typeof cropRec.y === 'number' ? cropRec.y : 50,
          zoom: typeof cropRec.zoom === 'number' ? cropRec.zoom : 1,
        },
        buttonLabel: doc.buttonLabel || 'Learn more',
        ...dest,
      }
    }
  }

  return <PreviewCardFrameClient initial={initial} />
}
