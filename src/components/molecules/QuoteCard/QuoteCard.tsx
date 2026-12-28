import { LogoTile } from '@/components/molecules/LogoTile'
import type { PublicQuote } from '@/lib/testimonials'

import './QuoteCard.css'

export interface QuoteCardProps {
  item: PublicQuote
  className?: string
}

export function QuoteCard({ item, className }: QuoteCardProps) {
  const classes = ['c-quote-card', className].filter(Boolean).join(' ')

  return (
    <figure className={classes}>
      <div className="c-quote-card__head">
        <div className="c-quote-card__logo">
          <LogoTile organisation={item.organisation} />
        </div>
        <span className="c-quote-card__tag">{item.productName}</span>
      </div>
      <blockquote className="c-quote-card__blockquote">
        <p className="c-quote-card__text">{`“${item.quote}”`}</p>
      </blockquote>
      <figcaption className="c-quote-card__author">{item.organisation.name}</figcaption>
    </figure>
  )
}
