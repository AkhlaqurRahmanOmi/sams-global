'use client'
// Client: expandable "Pages" row in the sidebar that reveals every built-in and created page.

import { Link } from '@payloadcms/ui'
import { useState } from 'react'

export type NavPageLink = {
  key: string
  label: string
  href: string
  current: boolean
  isDraft?: boolean
}

export type NavPagesToggleProps = {
  href: string
  current: boolean
  defaultOpen?: boolean
  pages: readonly NavPageLink[]
}

export function NavPagesToggle({
  href,
  current,
  defaultOpen = false,
  pages,
}: NavPagesToggleProps) {
  const [open, setOpen] = useState(defaultOpen || pages.some((p) => p.current))

  return (
    <div className="c-adm-nav__pages">
      <div className="c-adm-nav__pages-row">
        <Link
          className="c-adm-nav__link c-adm-nav__link--parent c-adm-nav__pages-link"
          href={href}
          aria-current={current ? 'page' : undefined}
        >
          Pages
        </Link>
        {pages.length ? (
          <button
            type="button"
            className="c-adm-nav__pages-btn"
            aria-expanded={open}
            aria-controls="c-adm-nav-pages-list"
            aria-label={open ? 'Hide every page' : 'Show every page'}
            onClick={() => setOpen((v) => !v)}
          >
            <span
              className={`c-adm-nav__chev${open ? ' c-adm-nav__chev--open' : ''}`}
              aria-hidden="true"
            >
              ▾
            </span>
          </button>
        ) : null}
      </div>

      {open && pages.length ? (
        <ul className="c-adm-nav__pages-list" id="c-adm-nav-pages-list" role="list">
          {pages.map((p) => (
            <li key={p.key}>
              <Link
                className="c-adm-nav__sublink"
                href={p.href}
                aria-current={p.current ? 'page' : undefined}
              >
                {p.label}
                {p.isDraft ? ' (draft)' : ''}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
