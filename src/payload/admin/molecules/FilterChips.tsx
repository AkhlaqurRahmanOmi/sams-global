'use client'
// Client: interactive filter chip bar supporting instant client filtering or URL-backed links.

import { Link } from '@payloadcms/ui'

export type FilterChip = {
  key: string
  label: string
  count?: number
  href?: string
}

export type FilterChipsProps = {
  items: readonly FilterChip[]
  activeKey: string
  label: string
  onChange?: (key: string) => void
  className?: string
}

/** Pill-shaped filter chips matching `Admin-Events.dc.html`. */
export function FilterChips({ items, activeKey, label, onChange, className }: FilterChipsProps) {
  return (
    <div
      className={`c-adm-chips${className ? ` ${className}` : ''}`}
      role="group"
      aria-label={label}
    >
      {items.map((item) => {
        const active = item.key === activeKey
        if (item.href && !onChange) {
          return (
            <Link
              key={item.key}
              className="c-adm-chips__item"
              href={item.href}
              aria-current={active ? 'true' : undefined}
            >
              <span>{item.label}</span>
              {item.count !== undefined ? (
                <span className="c-adm-chips__count">{item.count}</span>
              ) : null}
            </Link>
          )
        }
        return (
          <button
            key={item.key}
            type="button"
            className="c-adm-chips__item"
            aria-pressed={active}
            onClick={() => onChange?.(item.key)}
          >
            <span>{item.label}</span>
            {item.count !== undefined ? (
              <span className="c-adm-chips__count">{item.count}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
