import { Link } from '@payloadcms/ui'
import type { ReactNode } from 'react'

export type BreadcrumbItem = {
  label: string
  href?: string
}

export type AdminPageHeaderProps = {
  breadcrumbs?: readonly BreadcrumbItem[]
  title: string
  helpGuide?: string
  intro?: ReactNode
  actions?: ReactNode
  className?: string
}

/**
 * Standard admin page header (spec 19, AD-S4, Task A7): breadcrumb, H1, "Help with this screen",
 * intro text, and primary actions (stacked on phone, right-aligned from 768px).
 */
export function AdminPageHeader({
  breadcrumbs,
  title,
  helpGuide,
  intro,
  actions,
  className,
}: AdminPageHeaderProps) {
  return (
    <header className={`c-adm-pagehead${className ? ` ${className}` : ''}`}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <nav className="c-adm-pagehead__crumbs" aria-label="Breadcrumb">
          {breadcrumbs.map((crumb, idx) => (
            <span key={`${crumb.label}-${idx}`} className="c-adm-pagehead__crumb">
              {idx > 0 ? (
                <span className="c-adm-pagehead__sep" aria-hidden="true">
                  /
                </span>
              ) : null}
              {crumb.href ? (
                <Link className="c-adm-pagehead__crumb-link" href={crumb.href}>
                  {crumb.label}
                </Link>
              ) : (
                <span>{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      ) : null}

      <div className="c-adm-pagehead__row">
        <div className="c-adm-pagehead__main">
          <h1 className="c-adm-pagehead__title">{title}</h1>
          {helpGuide ? (
            <Link
              className="c-adm-pagehead__help"
              href={`/admin/help?guide=${encodeURIComponent(helpGuide)}#guide`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="17.3" r="1.2" fill="currentColor" />
              </svg>
              Help with this screen
            </Link>
          ) : null}
          {intro ? <p className="c-adm-pagehead__intro">{intro}</p> : null}
        </div>

        {actions ? <div className="c-adm-pagehead__actions">{actions}</div> : null}
      </div>
    </header>
  )
}
