import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'

import { ColourDot } from '@/components/atoms/ColourDot'
import type { InstitutionsProductItem } from '@/lib/audience'

import './AudienceProductCard.css'

export interface AudienceProductCardProps {
  item: InstitutionsProductItem
  className?: string
}

export function AudienceProductCard({ item, className }: AudienceProductCardProps) {
  const classes = ['c-audience-product-card', className].filter(Boolean).join(' ')
  const accentVars = {
    '--product-accent': item.product.accent.main,
  } as CSSProperties

  return (
    <li className={classes} style={accentVars}>
      <div className="c-audience-product-card__logo-box">
        {item.product.logo ? (
          <Image
            alt={item.product.logo.alt}
            className="c-audience-product-card__logo"
            height={item.product.logo.height}
            src={item.product.logo.src}
            width={item.product.logo.width}
          />
        ) : (
          <div className="c-audience-product-card__wordmark">
            <ColourDot colour={item.product.accent.main} />
            <span className="c-audience-product-card__name">{item.product.name}</span>
          </div>
        )}
      </div>
      <h3 className="c-audience-product-card__heading">{item.heading}</h3>
      <p className="c-audience-product-card__text">{item.text}</p>
      <Link className="c-audience-product-card__link" href={item.product.href}>
        {item.linkLabel} <span aria-hidden="true">→</span>
      </Link>
    </li>
  )
}
