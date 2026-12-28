import { Gutter, Link } from '@payloadcms/ui'
import type { Payload, PayloadRequest, TypedUser } from 'payload'

import type { AccessUser } from '@/lib/access/can'
import { loadOverview } from '@/lib/admin/overview'
import { getViewAsContext } from '@/lib/admin/viewAsServer'

import { Pill, type PillTone } from '../atoms/Pill'
import { DataTable, type DataTableColumn, type DataTableRow } from '../molecules/DataTable'
import { FieldCard } from '../molecules/FieldCard'
import { AdminPageHeader } from '../organisms/AdminPageHeader'

const whenFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/London',
})

const ACTION_LABEL: Record<string, string> = {
  publish: 'Published',
  unpublish: 'Unpublished',
  delete: 'Deleted',
  archive: 'Archived',
  restore: 'Restored',
  export: 'Exported',
}

function actionLabel(a: string): string {
  if (ACTION_LABEL[a]) return ACTION_LABEL[a]
  const [, verb] = a.split('.')
  return verb ? `${verb.charAt(0).toUpperCase()}${verb.slice(1)}d` : a
}

function actionTone(a: string): PillTone {
  if (a === 'publish' || a === 'restore' || a.endsWith('create')) return 'published'
  if (a.endsWith('delete') || a === 'unpublish') return 'alert'
  if (a === 'archive') return 'archived'
  return 'draft'
}

const RECENT_COLUMNS: readonly DataTableColumn[] = [
  { key: 'item', label: 'Item' },
  { key: 'who', label: 'Edited by' },
  { key: 'when', label: 'When' },
  { key: 'status', label: 'Status' },
]

/**
 * Admin Overview (server, spec 19 AD-1, Q-AD-3, Q-AD-7): matches Admin.dc.html,
 * computed from the active "View as" role when an admin previews another role.
 */
export async function Overview({
  payload,
  user,
  req,
}: {
  payload: Payload
  user?: TypedUser | null
  req?: PayloadRequest
}) {
  const { effectiveUser } = await getViewAsContext(
    payload,
    (user ?? null) as AccessUser | null,
    req?.headers ?? null,
  )
  const accessUser = (effectiveUser ?? {}) as AccessUser & Record<string, unknown>
  const data = await loadOverview(payload, accessUser)
  const firstName = typeof accessUser.name === 'string' ? accessUser.name.split(' ')[0] : ''

  const recentRows: DataTableRow[] = (data.recent ?? []).map((c) => ({
    key: c.id,
    cells: {
      item: c.href ? (
        <Link className="c-adm-overview__link" href={c.href}>
          {c.item}
        </Link>
      ) : (
        c.item
      ),
      who: c.who,
      when: c.when ? (
        <time dateTime={c.when}>{whenFormatter.format(new Date(c.when))}</time>
      ) : null,
      status: <Pill tone={actionTone(c.action)}>{actionLabel(c.action)}</Pill>,
    },
  }))

  return (
    <Gutter className="c-adm-overview">
      <AdminPageHeader
        title="Overview"
        intro={`${firstName ? `Hello ${firstName}. ` : ''}What would you like to do?`}
      />

      {data.shortcuts.length ? (
        <ul className="c-adm-overview__shortcuts" role="list">
          {data.shortcuts.map((s) => (
            <li key={s.key} className="c-adm-overview__shortcut-item">
              <Link className="c-adm-overview__shortcut" href={s.href}>
                <div className="c-adm-overview__shortcut-top">
                  <span className="c-adm-overview__glyph" aria-hidden="true">
                    {s.glyph}
                  </span>
                  {s.key === 'homepage-feature' && data.homepageFeatureState ? (
                    <Pill tone={data.homepageFeatureState === 'published' ? 'published' : 'draft'}>
                      {data.homepageFeatureState === 'published' ? 'Published' : 'Draft'}
                    </Pill>
                  ) : null}
                </div>
                <span className="c-adm-overview__shortcut-title">{s.title}</span>
                <span className="c-adm-overview__shortcut-text">{s.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <FieldCard title="Needs attention" headingId="overview-attention" flush>
        {data.attention.length ? (
          <ul className="c-adm-overview__rows" role="list">
            {data.attention.map((r) => (
              <li key={r.key}>
                <Link className="c-adm-overview__row" href={r.href}>
                  <Pill tone={r.tone === 'review' ? 'review' : r.tone === 'alert' ? 'alert' : 'info'}>
                    {r.count}
                  </Pill>
                  <span className="c-adm-overview__row-label">{r.label}</span>
                  <span className="c-adm-overview__row-go" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="c-adm-overview__empty">Nothing needs your attention right now.</p>
        )}
      </FieldCard>

      <FieldCard
        title="Shared site content"
        headingId="overview-shared"
        accent
        className="c-adm-overview__shared"
      >
        <p className="c-adm-overview__shared-lead">
          {data.lastPublish ? (
            <>
              Site content was last published{' '}
              {data.lastPublish.when ? (
                <time dateTime={data.lastPublish.when}>
                  {whenFormatter.format(new Date(data.lastPublish.when))}
                </time>
              ) : null}{' '}
              by <strong>{data.lastPublish.who}</strong>
              {data.lastPublish.item ? ` (${data.lastPublish.item})` : ''}.
            </>
          ) : (
            'No published site changes have been recorded yet.'
          )}
        </p>
        <p className="c-adm-overview__notice">
          <strong>Who sees it:</strong> drafts are visible only to signed-in staff. Visitors see
          changes on the website only once someone with publishing rights puts them live.
        </p>
      </FieldCard>

      {data.recent ? (
        <FieldCard title="Recent changes" headingId="overview-recent" flush>
          {recentRows.length ? (
            <DataTable
              caption="Recent changes"
              columns={RECENT_COLUMNS}
              rows={recentRows}
            />
          ) : (
            <p className="c-adm-overview__empty">No changes recorded yet.</p>
          )}
        </FieldCard>
      ) : null}

      <p className="c-adm-overview__help">
        New to the admin? <Link href="/admin/help">Open the help guides</Link>.
      </p>
    </Gutter>
  )
}
