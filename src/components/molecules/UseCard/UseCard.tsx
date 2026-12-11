import Link from 'next/link'
import type { CSSProperties } from 'react'

import { SceneIllustration } from '@/components/atoms/SceneIllustration'
import type { InstitutionsUseItem } from '@/lib/audience'

import './UseCard.css'

export interface UseCardProps {
  item: InstitutionsUseItem
  className?: string
}

export function UseCard({ item, className }: UseCardProps) {
  const classes = ['c-use-card', className].filter(Boolean).join(' ')
  const accentVars = {
    '--accent-main': item.product.accent.main,
    '--accent-text': item.product.accent.text,
    '--accent-tint': item.product.accent.tint,
    '--accent-line': item.product.accent.line,
    '--accent-on': item.product.accent.on,
  } as CSSProperties

  return (
    <li className={classes} style={accentVars}>
      <SceneIllustration className="c-use-card__art" scene={item.illustration} />
      <div className="c-use-card__body">
        <span className="c-use-card__product">{item.product.name}</span>
        <h3 className="c-use-card__heading">{item.heading}</h3>
        <p className="c-use-card__text">{item.text}</p>
        <Link className="c-use-card__link" href={item.product.href}>
          {item.linkLabel} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </li>
  )
}
