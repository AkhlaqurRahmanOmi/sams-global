import { PreviewCard } from '@/components/molecules/PreviewCard'
import type { PublicPreviewCard } from '@/lib/preview-cards-data'

import './PreviewCards.css'

export interface PreviewCardsProps {
  cards: PublicPreviewCard[]
}

/** Featured preview cards above the footer (spec 15, Main.dc.html). No cards → no section. */
export function PreviewCards({ cards }: PreviewCardsProps) {
  if (cards.length === 0) {
    return null
  }

  return (
    <section aria-label="Featured" className="c-preview-cards">
      <div className="u-container c-preview-cards__list">
        {cards.map((card) => (
          <PreviewCard card={card} key={card.id} />
        ))}
      </div>
    </section>
  )
}
