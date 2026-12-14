import { Gutter, Link } from '@payloadcms/ui'
import type { Payload, TypedUser } from 'payload'

import type { AccessUser } from '@/lib/access/can'
import { loadOverview } from '@/lib/admin/overview'

import './Overview.css'

const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London' })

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

function actionTone(a: string): string {
  if (a === 'publish' || a === 'restore' || a.endsWith('create')) return 'ok'
  if (a.endsWith('delete') || a === 'unpublish') return 'alert'
  return 'pending'
}

/** Admin Overview (server, spec 16 R4): replaces Payload's dashboard. Everything filtered by `can()`. */
export async function Overview({ payload, user }: { payload: Payload; user?: TypedUser | null }) {
  const accessUser = (user ?? {}) as AccessUser & Record<string, unknown>
  const data = await loadOverview(payload, accessUser)
  const firstName = typeof accessUser.name === 'string' ? accessUser.name.split(' ')[0] : ''

  return (
    <Gutter className="c-admin-overview">
      <header className="c-admin-overview__intro">
        <h1 className="c-admin-overview__title">Overview</h1>
        <p className="c-admin-overview__lead">
          {firstName ? `Hello ${firstName}. ` : ''}What would you like to do?
        </p>
      </header>

      {data.shortcuts.length ? (
        <ul className="c-admin-overview__shortcuts" role="list">
          {data.shortcuts.map((s) => (
            <li key={s.key} className="c-admin-overview__shortcut-item">
              <Link className="c-admin-overview__shortcut" href={s.href}>
                <span className="c-admin-overview__glyph" aria-hidden="true">
                  {s.glyph}
                </span>
                <span className="c-admin-overview__shortcut-title">{s.title}</span>
                <span className="c-admin-overview__shortcut-text">{s.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <section className="c-admin-overview__panel" aria-labelledby="overview-attention">
        <h2 className="c-admin-overview__heading" id="overview-attention">
          Needs attention
        </h2>
        {data.attention.length ? (
          <ul className="c-admin-overview__rows" role="list">
            {data.attention.map((r) => (
              <li key={r.key}>
                <Link className="c-admin-overview__row" href={r.href}>
                  <span className={`c-admin-overview__count c-admin-overview__count--${r.tone}`}>{r.count}</span>
                  <span className="c-admin-overview__row-label">{r.label}</span>
                  <span className="c-admin-overview__row-go" aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="c-admin-overview__empty">Nothing needs your attention right now.</p>
        )}
      </section>

      {data.recent ? (
        <section className="c-admin-overview__panel" aria-labelledby="overview-recent">
          <h2 className="c-admin-overview__heading" id="overview-recent">
            Recent changes
          </h2>
          {data.recent.length ? (
            <table className="c-admin-overview__table">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Change</th>
                  <th scope="col">Who</th>
                  <th scope="col">When</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((c) => (
                  <tr key={c.id}>
                    <td data-label="Item">
                      {c.href ? <Link href={c.href}>{c.item}</Link> : c.item}
                    </td>
                    <td data-label="Change">
                      <span className={`c-admin-overview__pill c-admin-overview__pill--${actionTone(c.action)}`}>
                        {actionLabel(c.action)}
                      </span>
                    </td>
                    <td data-label="Who">{c.who}</td>
                    <td data-label="When">
                      {c.when ? <time dateTime={c.when}>{when.format(new Date(c.when))}</time> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="c-admin-overview__empty">No changes recorded yet.</p>
          )}
        </section>
      ) : null}

      <p className="c-admin-overview__help">
        New to the admin? <Link href="/admin/help">Open the help guides</Link>.
      </p>
    </Gutter>
  )
}
