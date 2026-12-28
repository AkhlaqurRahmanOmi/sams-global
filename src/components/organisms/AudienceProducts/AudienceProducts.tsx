import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { AudienceProductCard } from '@/components/molecules/AudienceProductCard'
import type { InstitutionsProductItem } from '@/lib/audience'

import './AudienceProducts.css'

export interface AudienceProductsProps {
  heading: string
  items: InstitutionsProductItem[]
  independence?: string | null
  action?: { label: string; href: string } | null
  headingId?: string
  className?: string
}

export function AudienceProducts({
  heading,
  items,
  independence,
  action,
  headingId = 'audience-products-title',
  className,
}: AudienceProductsProps) {
  if (items.length === 0) {
    return null
  }

  const classes = ['c-audience-products', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby={headingId} className={classes} id="products">
      <div className="u-container c-audience-products__inner">
        <h2 className="c-audience-products__heading" id={headingId}>
          {heading}
        </h2>
        <ul aria-label={heading} className="c-audience-products__grid">
          {items.map((item) => (
            <AudienceProductCard item={item} key={item.id} />
          ))}
        </ul>
        {independence ? (
          <p className="c-audience-products__independence">
            <Icon className="c-audience-products__check" name="check-circle" size="md" />
            <span>{independence}</span>
          </p>
        ) : null}
        {action ? (
          <div className="c-audience-products__action">
            <Button href={action.href} variant="outline">
              {action.label}
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
