import type {
  ResolvedBrochureInfo,
  ResolvedStatInfo,
} from './types'
import { getPayloadClient } from '@/lib/payload'
import { formatStat, type StatFormat } from '@/lib/statistics/format'

export async function loadPageRenderContext(): Promise<{
  brochuresBySlug: Record<string, ResolvedBrochureInfo>
  statisticsById: Record<string, ResolvedStatInfo>
}> {
  const payload = await getPayloadClient()
  const [brochuresRes, statsRes] = await Promise.all([
    payload.find({
      collection: 'brochures',
      depth: 1,
      limit: 200,
      overrideAccess: true,
      where: { _status: { equals: 'published' } },
    }),
    payload.find({
      collection: 'statistics',
      depth: 0,
      limit: 200,
      overrideAccess: true,
      where: {
        and: [{ _status: { equals: 'published' } }, { archived: { not_equals: true } }],
      },
    }),
  ])

  const brochuresBySlug: Record<string, ResolvedBrochureInfo> = {}
  for (const raw of brochuresRes.docs as unknown as Array<Record<string, unknown>>) {
    const slug = typeof raw.slug === 'string' ? raw.slug : ''
    if (!slug) continue
    const cover =
      (raw.pageOneCover && typeof raw.pageOneCover === 'object'
        ? (raw.pageOneCover as { url?: string })
        : null) ??
      (raw.cover && typeof raw.cover === 'object' ? (raw.cover as { url?: string }) : null)
    const pagesCount = typeof raw.pageCount === 'number' ? raw.pageCount : null
    brochuresBySlug[slug] = {
      slug,
      title: String(raw.title ?? slug),
      description: typeof raw.shortDescription === 'string' ? raw.shortDescription : '',
      coverSrc: cover?.url ? cover.url.replace(/\/+$/, '') : undefined,
      sizeLabel: pagesCount ? `PDF · ${pagesCount} pages` : 'PDF',
    }
  }

  const statisticsById: Record<string, ResolvedStatInfo> = {}
  for (const raw of statsRes.docs as unknown as Array<Record<string, unknown>>) {
    const id = String(raw.id ?? '')
    if (!id) continue
    const value =
      typeof raw.value === 'number'
        ? formatStat({
            value: raw.value,
            format: (typeof raw.format === 'string' ? raw.format : 'integer') as StatFormat,
          })
        : String(raw.display ?? raw.title ?? '')
    statisticsById[id] = {
      id,
      value,
      label: String(raw.label ?? ''),
      note: typeof raw.note === 'string' ? raw.note : undefined,
    }
  }

  return { brochuresBySlug, statisticsById }
}
