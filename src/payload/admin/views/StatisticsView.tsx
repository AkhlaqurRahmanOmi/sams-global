import { Gutter } from '@payloadcms/ui'
import type { DocumentViewServerProps, ListViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { loadStatisticsAdminData } from '@/lib/statistics/admin-data'
import { STAT_VIEWS, type StatView } from '@/lib/statistics/sections'

import { StatisticsClient } from './StatisticsClient'

type CombinedProps = Partial<ListViewServerProps & DocumentViewServerProps>

const first = (v: unknown): string =>
  Array.isArray(v) ? (typeof v[0] === 'string' ? v[0] : '') : typeof v === 'string' ? v : ''

/**
 * Website statistics: Library + Homepage / Product pages / About us placement tabs (spec 19 AD-4, C4).
 * Used as the list view and the edit root of `statistics`, so `/admin/collections/statistics/<id>` opens the figure.
 */
export async function StatisticsView(props: CombinedProps) {
  const req = props.initPageResult?.req
  const payload = props.payload ?? req?.payload
  if (!payload) return null
  const { effectiveUser } = await getViewAsContext(
    payload,
    (props.user ?? req?.user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )
  if (!can(effectiveUser, 'homepage.edit') && !can(effectiveUser, 'pages.edit')) {
    return (
      <Gutter>
        <p>You don’t have access to Website statistics.</p>
      </Gutter>
    )
  }

  const { stats, slots, products } = await loadStatisticsAdminData(payload)
  const rawView = first(props.searchParams?.view)
  const initialView: StatView = STAT_VIEWS.some((v) => v.key === rawView) ? (rawView as StatView) : 'library'
  const docId = props.doc?.id != null ? String(props.doc.id) : first(props.searchParams?.id)

  return (
    <Gutter>
      <StatisticsClient
        initialStats={stats}
        initialSlots={slots}
        products={products}
        initialView={initialView}
        initialSel={stats.some((s) => s.id === docId) ? docId : (stats[0]?.id ?? '')}
        perms={{
          homeEdit: can(effectiveUser, 'homepage.edit'),
          homePublish: can(effectiveUser, 'homepage.publish'),
          pagesEdit: can(effectiveUser, 'pages.edit'),
          pagesPublish: can(effectiveUser, 'pages.publish'),
        }}
      />
    </Gutter>
  )
}
