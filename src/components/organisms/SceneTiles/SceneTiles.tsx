import type { CSSProperties } from 'react'

import { TextLink } from '@/components/atoms/TextLink'
import { SceneTile } from '@/components/molecules/SceneTile'
import type { AgencyTileItem, AudienceAction } from '@/lib/audience'
import type { ShellProduct } from '@/lib/site-shell'

import './SceneTiles.css'

export interface SceneTilesProps {
  heading: string
  items: AgencyTileItem[]
  link?: AudienceAction | null
  accent?: ShellProduct['accent'] | null
  headingId?: string
  className?: string
}

export function SceneTiles({
  heading,
  items,
  link,
  accent,
  headingId = 'crm-tiles-title',
  className,
}: SceneTilesProps) {
  if (items.length === 0) {
    return null
  }

  const classes = ['c-scene-tiles', className].filter(Boolean).join(' ')
  const accentVars = accent
    ? ({
        '--accent-main': accent.main,
        '--accent-text': accent.text,
        '--accent-tint': accent.tint,
        '--accent-line': accent.line,
        '--accent-on': accent.on,
      } as CSSProperties)
    : undefined

  return (
    <section
      aria-labelledby={headingId}
      className={classes}
      id="what-sams-crm-does"
      style={accentVars}
    >
      <div className="u-container c-scene-tiles__inner">
        <h2 className="c-scene-tiles__heading" id={headingId}>
          {heading}
        </h2>
        <ul className="c-scene-tiles__grid">
          {items.map((item) => (
            <SceneTile item={item} key={item.id} />
          ))}
        </ul>
        {link ? (
          <TextLink className="c-scene-tiles__link" href={link.href}>
            {link.label} <span aria-hidden="true">→</span>
          </TextLink>
        ) : null}
      </div>
    </section>
  )
}
