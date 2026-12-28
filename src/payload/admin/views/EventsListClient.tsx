'use client'
// Client: instant ?filter= chips and responsive table for Events & Insights list (Task B1).

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'
import { DataTable, type DataTableColumn, type DataTableRow } from '../molecules/DataTable'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'
import { type FilterChip, FilterChips } from '../molecules/FilterChips'

export type EventListRow = {
  id: string
  title: string
  slug: string
  type: 'event' | 'article'
  kindLabel: string
  day: string
  mon: string
  dateLabel: string
  statusLabel: string
  statusTone: PillTone
  isDraft: boolean
  isArchived: boolean
  lastEdited: string
}

export type EventsListClientProps = {
  rows: readonly EventListRow[]
  initialFilter: string
  canEdit: boolean
}

const COLUMNS: readonly DataTableColumn[] = [
  { key: 'date', label: 'Date' },
  { key: 'title', label: 'Title' },
  { key: 'type', label: 'Type' },
  { key: 'status', label: 'Status' },
  { key: 'edited', label: 'Last edited' },
  { key: 'actions', label: 'Actions', align: 'right', srOnly: true },
]

export function EventsListClient({ rows, initialFilter, canEdit }: EventsListClientProps) {
  const router = useRouter()
  const [filter, setFilter] = useState(initialFilter)

  const pickFilter = (next: string) => {
    setFilter(next)
    const qs = next === 'all' ? '' : `?filter=${encodeURIComponent(next)}`
    router.replace(`/admin/collections/events${qs}`, { scroll: false })
  }

  const chips: FilterChip[] = [
    { key: 'all', label: 'All', count: rows.filter((r) => !r.isArchived).length },
    {
      key: 'events',
      label: 'Events',
      count: rows.filter((r) => !r.isArchived && r.type === 'event').length,
    },
    {
      key: 'articles',
      label: 'Articles',
      count: rows.filter((r) => !r.isArchived && r.type === 'article').length,
    },
    {
      key: 'drafts',
      label: 'Drafts',
      count: rows.filter((r) => !r.isArchived && r.isDraft).length,
    },
    { key: 'archived', label: 'Archived', count: rows.filter((r) => r.isArchived).length },
  ]

  const filtered = rows.filter((r) => {
    if (filter === 'events') return !r.isArchived && r.type === 'event'
    if (filter === 'articles') return !r.isArchived && r.type === 'article'
    if (filter === 'drafts') return !r.isArchived && r.isDraft
    if (filter === 'archived') return r.isArchived
    return !r.isArchived
  })

  const tableRows: DataTableRow[] = filtered.map((r) => ({
    key: r.id,
    cells: {
      date: (
        <span className="c-adm-events__tile" role="img" aria-label={r.dateLabel}>
          <span className="c-adm-events__tile-day">{r.day}</span>
          <span className="c-adm-events__tile-mon">{r.mon}</span>
        </span>
      ),
      title: (
        <>
          <span className="c-adm-events__item-title">{r.title}</span>
          <span className="c-adm-events__item-slug">/events-and-insights/{r.slug}/</span>
        </>
      ),
      type: r.kindLabel,
      status: <Pill tone={r.statusTone}>{r.statusLabel}</Pill>,
      edited: <span className="c-adm-events__help">{r.lastEdited}</span>,
      actions: canEdit ? (
        <Button size="sm" variant="secondary" href={`/admin/collections/events/${r.id}`}>
          Edit
        </Button>
      ) : null,
    },
  }))

  return (
    <FieldCard flush>
      <div className="c-adm-events__filters">
        <FilterChips
          items={chips}
          activeKey={filter}
          label="Filter events and articles"
          onChange={pickFilter}
        />
      </div>
      <DataTable
        caption="Events and articles, newest first"
        columns={COLUMNS}
        rows={tableRows}
        empty={
          <EmptyState
            title="Nothing here yet"
            text="No events or articles match this filter."
          />
        }
      />
    </FieldCard>
  )
}
