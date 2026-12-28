import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { StatusPill } from '@/components/atoms/StatusPill'
import type { PreviewView } from '@/lib/previews/view'

import './PreviewPanel.css'

export interface PreviewPanelLogo {
  src: string
  width: number
  height: number
  alt: string
}

export interface PreviewPanelProps {
  view: PreviewView
  logo?: PreviewPanelLogo | null
  id?: string
  /** ARIA tabpanel wiring, set by the carousel. */
  role?: 'tabpanel'
  labelledBy?: string
  live?: 'off' | 'polite'
  /** Pause / Replay controls (client only). */
  controls?: ReactNode
  /** "Explore …" link to the product page; off on the product page itself (spec 17, DP-4). */
  showLink?: boolean
}

/**
 * One product preview panel (spec 15). Pure markup from a `PreviewView`, so the server (final state)
 * and `PreviewCarousel` (each animation step) render the same thing. Every panel says "Sample data" (FR-ST-9).
 */
export function PreviewPanel({
  view,
  logo,
  id,
  role,
  labelledBy,
  live,
  controls,
  showLink = true,
}: PreviewPanelProps) {
  return (
    <div
      aria-labelledby={labelledBy}
      aria-live={live}
      className={`c-preview-panel c-preview-panel--${view.key}`}
      id={id}
      role={role}
    >
      <div className="c-preview-panel__head">
        {logo ? (
          <Image
            alt={view.productName}
            className="c-preview-panel__logo"
            height={logo.height}
            src={logo.src}
            unoptimized={logo.src.endsWith('.svg')}
            width={logo.width}
          />
        ) : (
          <span className="c-preview-panel__name">{view.productName}</span>
        )}
        <StatusPill className="c-preview-panel__sample" tone="neutral">
          Sample data
        </StatusPill>
      </div>

      <div className="c-preview-panel__intro">
        <p className="c-preview-panel__title">{view.title}</p>
        <p className="c-preview-panel__text">{view.text}</p>
      </div>

      {view.figures.length > 0 ? (
        <dl className={`c-preview-panel__figures c-preview-panel__figures--${Math.min(4, view.figures.length)}`}>
          {view.figures.map((figure, index) => (
            <div className="c-preview-panel__figure" key={`${figure.label}-${index}`}>
              <dt className="c-preview-panel__figure-label">{figure.label}</dt>
              <dd className="c-preview-panel__figure-value">{figure.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {view.progress !== null ? (
        <progress
          aria-label="Verification progress"
          className="c-preview-panel__bar"
          max={100}
          value={view.progress}
        />
      ) : null}

      {view.trip ? (
        <div className="c-preview-panel__trip">
          <div className="c-preview-panel__trip-copy">
            <p className="c-preview-panel__trip-name">{view.trip.name}</p>
            <p className="c-preview-panel__trip-dates">{view.trip.dates}</p>
          </div>
          <StatusPill tone={view.trip.tone}>{view.trip.approval}</StatusPill>
        </div>
      ) : null}

      <ul className="c-preview-panel__rows">
        {view.rows.map((row, index) => (
          <li
            className={['c-preview-panel__row', row.dim ? 'c-preview-panel__row--dim' : '']
              .filter(Boolean)
              .join(' ')}
            key={index}
          >
            <span className="c-preview-panel__cells">
              {row.cells.map((cell, cellIndex) => (
                <span
                  className={[
                    'c-preview-panel__cell',
                    cell.bold ? 'c-preview-panel__cell--bold' : '',
                    cell.muted ? 'c-preview-panel__cell--muted' : '',
                    cell.end ? 'c-preview-panel__cell--end' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  key={cellIndex}
                >
                  {cell.text}
                </span>
              ))}
            </span>
            <span className="c-preview-panel__pills">
              {row.pills.map((pill, pillIndex) => (
                <StatusPill key={pillIndex} tone={pill.tone}>
                  {pill.text}
                </StatusPill>
              ))}
            </span>
          </li>
        ))}
      </ul>

      <div className="c-preview-panel__foot">
        {view.chip ? (
          <StatusPill tone={view.chip.tone}>{view.chip.text}</StatusPill>
        ) : (
          <p className="c-preview-panel__footnote">{view.footnote}</p>
        )}
        {showLink ? (
          <Link className="c-preview-panel__link" href={view.href}>
            {view.linkLabel} →
          </Link>
        ) : null}
      </div>

      {controls ? <div className="c-preview-panel__controls">{controls}</div> : null}
    </div>
  )
}
