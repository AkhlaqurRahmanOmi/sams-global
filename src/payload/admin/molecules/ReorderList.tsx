'use client'
// Client: keyboard-accessible up/down reordering list without drag-and-drop.

import type { ReactNode } from 'react'

import { Pill, type PillTone } from '../atoms/Pill'

export type ReorderListItem = {
  id: string
  title: string
  meta?: string
  statusLabel?: string
  statusTone?: PillTone
  active?: boolean
  extra?: ReactNode
}

export type ReorderListProps = {
  items: readonly ReorderListItem[]
  numbered?: boolean
  disabled?: boolean
  onMove: (index: number, direction: -1 | 1) => void
  onSelect?: (id: string) => void
  onRemove?: (id: string) => void
  removeLabel?: string
  className?: string
}

/** Accessible ordered list with explicit Up / Down buttons (no drag). */
export function ReorderList({
  items,
  numbered = true,
  disabled = false,
  onMove,
  onSelect,
  onRemove,
  removeLabel = 'Remove',
  className,
}: ReorderListProps) {
  return (
    <ol className={`c-adm-reorder${className ? ` ${className}` : ''}`}>
      {items.map((item, idx) => (
        <li
          key={item.id}
          className={`c-adm-reorder__row${item.active ? ' c-adm-reorder__row--active' : ''}`}
          aria-current={item.active ? 'true' : undefined}
        >
          {numbered ? (
            <span className="c-adm-reorder__index" aria-hidden="true">
              {idx + 1}
            </span>
          ) : (
            <span aria-hidden="true" />
          )}

          <div className="c-adm-reorder__main">
            {onSelect ? (
              <button
                type="button"
                className="c-adm-reorder__trigger"
                onClick={() => onSelect(item.id)}
              >
                <span className="c-adm-reorder__title">{item.title}</span>
                {item.meta ? <span className="c-adm-reorder__meta">{item.meta}</span> : null}
              </button>
            ) : (
              <>
                <span className="c-adm-reorder__title">{item.title}</span>
                {item.meta ? <span className="c-adm-reorder__meta">{item.meta}</span> : null}
              </>
            )}
          </div>

          <div className="c-adm-reorder__controls">
            {item.statusLabel ? <Pill tone={item.statusTone}>{item.statusLabel}</Pill> : null}
            {item.extra}
            <button
              type="button"
              className="c-adm-reorder__icon-btn"
              disabled={disabled || idx === 0}
              onClick={() => onMove(idx, -1)}
              aria-label={`Move ${item.title} up`}
            >
              ↑
            </button>
            <button
              type="button"
              className="c-adm-reorder__icon-btn"
              disabled={disabled || idx === items.length - 1}
              onClick={() => onMove(idx, 1)}
              aria-label={`Move ${item.title} down`}
            >
              ↓
            </button>
            {onRemove ? (
              <button
                type="button"
                className="c-adm-reorder__icon-btn"
                disabled={disabled}
                onClick={() => onRemove(item.id)}
                aria-label={`${removeLabel} ${item.title}`}
              >
                ×
              </button>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
