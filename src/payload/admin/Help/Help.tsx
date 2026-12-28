import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, Link, SetStepNav } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'

import { AREA_LABELS, guideById } from '@/lib/admin/help/guides'
import { SEARCH_TRIES, searchGuides } from '@/lib/admin/help/search'

import { HelpGuideSwitch } from '../HelpGuideSwitch/HelpGuideSwitch'

import './Help.css'

function param(v: unknown): string {
  if (Array.isArray(v)) return typeof v[0] === 'string' ? v[0] : ''
  return typeof v === 'string' ? v : ''
}

function helpHref(q: string, guide?: string): string {
  const sp = new URLSearchParams()
  if (q) sp.set('q', q)
  if (guide) sp.set('guide', guide)
  const qs = sp.toString()
  return `/admin/help${qs ? `?${qs}` : ''}${guide ? '#guide' : ''}`
}

/**
 * Help (server, spec 16 R5): custom root view at /admin/help. `?q=` searches, `?guide=` opens a guide.
 * Plain links and a GET form, so it works without JavaScript; HelpGuideSwitch only adds a cross-fade.
 */
export function Help({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { permissions, req, visibleEntities, locale } = initPageResult
  const q = param(searchParams?.q).slice(0, 80)
  const results = searchGuides(q)
  const open = guideById(param(searchParams?.guide)) ?? (q ? results[0] : undefined)

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user ?? undefined}
      viewType="help"
      visibleEntities={visibleEntities}
    >
      <SetStepNav nav={[{ label: 'Help' }]} />
      <Gutter className="c-admin-help">
        <header className="c-admin-help__intro">
          <h1 className="c-admin-help__title">Help</h1>
          <p className="c-admin-help__lead">Short guides for everyday tasks. Search, or pick a guide.</p>
        </header>

        <form className="c-admin-help__search" method="get" action="/admin/help" role="search">
          <label className="c-admin-help__label" htmlFor="help-q">
            Search the guides
          </label>
          <div className="c-admin-help__search-row">
            <input
              className="c-admin-help__input"
              id="help-q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="For example: publish, brochure, image"
              maxLength={80}
            />
            <button className="c-admin-help__submit" type="submit">
              Search
            </button>
          </div>
          <p className="c-admin-help__tries">
            Try:{' '}
            {SEARCH_TRIES.map((t, i) => (
              <span key={t}>
                <Link href={helpHref(t)}>{t}</Link>
                {i < SEARCH_TRIES.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        </form>

        <div className="c-admin-help__layout">
          <section className="c-admin-help__list" aria-labelledby="help-results">
            <h2 className="c-admin-help__heading" id="help-results">
              {q ? `${results.length} ${results.length === 1 ? 'guide' : 'guides'} for “${q}”` : 'All guides'}
            </h2>
            {results.length ? (
              <ul className="c-admin-help__guides" role="list">
                {results.map((g) => (
                  <li key={g.id}>
                    <Link
                      className="c-admin-help__guide-link"
                      href={helpHref(q, g.id)}
                      aria-current={open?.id === g.id ? 'true' : undefined}
                    >
                      <span className="c-admin-help__area">{AREA_LABELS[g.area]}</span>
                      <span className="c-admin-help__guide-title">{g.title}</span>
                      <span className="c-admin-help__guide-summary">{g.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="c-admin-help__empty">
                No guides match. Try another word, or <Link href="/admin/help">see all guides</Link>.
              </p>
            )}
          </section>

          <section className="c-admin-help__guide" id="guide" aria-live="polite">
            <HelpGuideSwitch guideKey={open?.id ?? 'none'}>
              {open ? (
                <article>
                  <p className="c-admin-help__area">{AREA_LABELS[open.area]}</p>
                  <h2 className="c-admin-help__guide-heading">{open.title}</h2>
                  <p className="c-admin-help__guide-lead">{open.summary}</p>
                  <h3 className="c-admin-help__sub">Where to start</h3>
                  <p>{open.start}</p>
                  <h3 className="c-admin-help__sub">Steps</h3>
                  <ol className="c-admin-help__steps">
                    {open.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <h3 className="c-admin-help__sub">Check it worked</h3>
                  <p>{open.check}</p>
                  <Link className="c-admin-help__go" href={open.screen.href}>
                    Go to {open.screen.label} <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ) : (
                <p className="c-admin-help__placeholder">Pick a guide from the list to read it here.</p>
              )}
            </HelpGuideSwitch>
          </section>
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}
