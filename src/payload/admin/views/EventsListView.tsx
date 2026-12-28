import { Gutter } from '@payloadcms/ui'
import type { ListViewServerProps } from 'payload'

import { type AccessUser, can } from '@/lib/access/can'
import { getViewAsContext } from '@/lib/admin/viewAsServer'
import { dateTile } from '@/lib/events/dates'
import { EVENT_KIND_LABELS } from '@/lib/events/view'

import { Button } from '../atoms/Button'
import type { PillTone } from '../atoms/Pill'
import { AdminPageHeader } from '../organisms/AdminPageHeader'
import { type EventListRow, EventsListClient } from './EventsListClient'

const whenFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/London',
})

function singleParam(v: unknown): string {
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : ''
  return typeof v === 'string' ? v : ''
}

/**
 * Custom collection list view for Events & Insights (server, spec 19 AD-8, Task B1).
 */
export async function EventsListView({ payload, user, searchParams }: ListViewServerProps) {
  const { effectiveUser } = await getViewAsContext(
    payload,
    (user ?? null) as AccessUser | null,
  )
  const canEdit = can(effectiveUser, 'events.edit')
  const filterParam = singleParam(searchParams?.filter)
  const initialFilter = ['all', 'events', 'articles', 'drafts', 'archived'].includes(filterParam)
    ? filterParam
    : 'all'

  const [eventsRes, auditRes] = await Promise.all([
    payload
      .find({
        collection: 'events',
        draft: true,
        sort: '-startDate',
        pagination: false,
        depth: 0,
        overrideAccess: false,
        user: effectiveUser ?? undefined,
      })
      .catch(() => null),
    payload
      .find({
        collection: 'audit-log',
        where: { entityType: { equals: 'events' } },
        sort: '-createdAt',
        limit: 200,
        depth: 1,
        overrideAccess: true,
      })
      .catch(() => null),
  ])

  const lastAuditByEventId = new Map<string, { who: string; when: string }>()
  for (const d of auditRes?.docs ?? []) {
    const row = d as unknown as Record<string, unknown>
    const eid = typeof row.entityId === 'string' ? row.entityId : ''
    if (!eid || lastAuditByEventId.has(eid)) continue
    const userObj = row.user && typeof row.user === 'object' ? (row.user as { name?: string }) : null
    const who =
      (userObj?.name && userObj.name.trim()) ||
      (typeof row.userEmail === 'string' ? row.userEmail : 'Staff')
    const when =
      typeof row.createdAt === 'string' ? whenFmt.format(new Date(row.createdAt)) : ''
    lastAuditByEventId.set(eid, { who, when })
  }

  const rows: EventListRow[] = (eventsRes?.docs ?? []).map((doc) => {
    const row = doc as unknown as Record<string, unknown>
    const id = String(row.id)
    const startDate = typeof row.startDate === 'string' ? row.startDate : ''
    const endDate = typeof row.endDate === 'string' && row.endDate ? row.endDate : startDate
    const dateLabel = typeof row.dateLabel === 'string' ? row.dateLabel : startDate
    const tile = dateTile(startDate, endDate, dateLabel)
    const type = row.type === 'article' ? 'article' : 'event'
    const kind = typeof row.kind === 'string' ? row.kind : 'in-person'
    const kindLabel =
      type === 'article'
        ? 'Article'
        : (EVENT_KIND_LABELS[kind as keyof typeof EVENT_KIND_LABELS] ?? 'Event')
    const isArchived = Boolean(row.archived)
    const isDraft = row._status !== 'published'

    let statusLabel = 'Published'
    let statusTone: PillTone = 'published'
    if (isArchived) {
      statusLabel = 'Archived'
      statusTone = 'archived'
    } else if (isDraft) {
      statusLabel = 'Draft'
      statusTone = 'draft'
    }

    const audit = lastAuditByEventId.get(id)
    const lastEdited = audit ? `${audit.who} · ${audit.when}` : 'Imported from the live site'

    return {
      id,
      title: typeof row.title === 'string' ? row.title : id,
      slug: typeof row.slug === 'string' ? row.slug : '',
      type,
      kindLabel,
      day: tile.day,
      mon: tile.mon,
      dateLabel: tile.label,
      statusLabel,
      statusTone,
      isDraft,
      isArchived,
      lastEdited,
    }
  })

  return (
    <Gutter className="c-adm-events">
      <AdminPageHeader
        title="Events & Insights"
        helpGuide="events-create"
        intro="Events and articles on the public Events & Insights page. Drafts stay private until someone with publishing rights puts them live."
        actions={
          canEdit ? (
            <>
              <Button variant="primary" href="/admin/collections/events/create?type=event">
                Create an event
              </Button>
              <Button variant="secondary" href="/admin/collections/events/create?type=article">
                Create an article
              </Button>
            </>
          ) : undefined
        }
      />

      <EventsListClient rows={rows} initialFilter={initialFilter} canEdit={canEdit} />
    </Gutter>
  )
}
