import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties, ReactNode } from 'react'

import { ColourDot } from '@/components/atoms/ColourDot'
import { Icon } from '@/components/atoms/Icon'
import { hasProductIllustration, ProductIllustration } from '@/components/atoms/ProductIllustration'
import type { ShellProduct } from '@/lib/site-shell'

import './ProductCard.css'

export interface ProductCardProps {
  product: ShellProduct
  showWorksOnOwn?: boolean
  className?: string
  /** Extra content above the link, e.g. the CRM card figures (13-statistics). */
  children?: ReactNode
}

export function ProductCard({
  product,
  showWorksOnOwn = false,
  className,
  children,
}: ProductCardProps) {
  const classes = ['c-product-card', className].filter(Boolean).join(' ')
  const accentVars = {
    '--product-accent': product.accent.main,
    // Read by the illustration.
    '--accent-main': product.accent.main,
    '--accent-text': product.accent.text,
    '--accent-tint': product.accent.tint,
    '--accent-line': product.accent.line,
    '--accent-on': product.accent.on,
  } as CSSProperties

  return (
    <article className={classes} style={accentVars}>
      {product.logo ? (
        <Image
          alt={product.logo.alt}
          className="c-product-card__logo"
          height={product.logo.height}
          src={product.logo.src}
          width={product.logo.width}
        />
      ) : (
        <div className="c-product-card__wordmark">
          <ColourDot colour={product.accent.main} />
          <span className="c-product-card__name">{product.name}</span>
        </div>
      )}
      {product.card.line ? <p className="c-product-card__line">{product.card.line}</p> : null}
      {product.card.body ? <p className="c-product-card__body">{product.card.body}</p> : null}
      {hasProductIllustration(product.key) ? (
        <div aria-hidden="true" className="c-product-card__illus">
          <ProductIllustration compact productKey={product.key} />
        </div>
      ) : null}
      {showWorksOnOwn ? (
        <span className="c-product-card__badge">
          <Icon name="check-circle" size="md" />
          Works on its own
        </span>
      ) : null}
      {children}
      <Link className="c-product-card__link" href={product.href}>
        Explore {product.name} →
      </Link>
    </article>
  )
}
