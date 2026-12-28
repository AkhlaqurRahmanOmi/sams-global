'use client'
// Client: interactive tab strip with optional status pills, supporting client state or route links.

import { Link } from '@payloadcms/ui'

import { Pill, type PillTone } from '../atoms/Pill'

export type TabItem = {
  key: string
  label: string
  href?: string
  statusLabel?: string
  statusTone?: PillTone
}

export type TabsProps = {
  items: readonly TabItem[]
  activeKey: string
  label: string
  onChange?: (key: string) => void
  className?: string
}

/** Underlined admin tab strip matching `Admin-ProductPreviews.dc.html` and `Admin-Statistics.dc.html`. */
export function Tabs({ items, activeKey, label, onChange, className }: TabsProps) {
  const isNav = !onChange && items.some((t) => Boolean(t.href))

  return (
    <div
      className={`c-adm-tabs${className ? ` ${className}` : ''}`}
      role={isNav ? 'navigation' : 'tablist'}
      aria-label={label}
    >
      {items.map((item) => {
        const active = item.key === activeKey
        const content = (
          <>
            <span>{item.label}</span>
            {item.statusLabel ? <Pill tone={item.statusTone}>{item.statusLabel}</Pill> : null}
          </>
        )
        if (item.href && !onChange) {
          return (
            <Link
              key={item.key}
              className="c-adm-tabs__tab"
              href={item.href}
              aria-current={active ? 'page' : undefined}
            >
              {content}
            </Link>
          )
        }
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            className="c-adm-tabs__tab"
            aria-selected={active}
            onClick={() => onChange?.(item.key)}
          >
            {content}
          </button>
        )
      })}
    </div>
  )
}
