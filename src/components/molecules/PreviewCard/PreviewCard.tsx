import type { DefaultNodeTypes, SerializedLinkNode } from '@payloadcms/richtext-lexical'
import { type JSXConvertersFunction, LinkJSXConverter, RichText } from '@payloadcms/richtext-lexical/react'
import Image from 'next/image'
import type { CSSProperties } from 'react'

import { Button } from '@/components/atoms/Button'
import type { PublicPreviewCard } from '@/lib/preview-cards-data'
import { type CardTargetCollection, cardTargetHref } from '@/lib/previews/destination'

import './PreviewCard.css'

/** Internal rich-text links resolve to the target's public route (FR-PB-12: internal routes allowed). */
function internalDocToHref({ linkNode }: { linkNode: SerializedLinkNode }): string {
  const doc = linkNode.fields.doc
  if (!doc || typeof doc.value !== 'object' || doc.value === null) return '#'
  const value = doc.value as { slug?: string | null; route?: string | null }
  return cardTargetHref(doc.relationTo as CardTargetCollection, value) ?? '#'
}

const converters: JSXConvertersFunction<DefaultNodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
})

export interface PreviewCardProps {
  card: PublicPreviewCard
}

/** One preview card (spec 15, PromoCards.dc.html): photo beside text, stacked on narrow screens. */
export function PreviewCard({ card }: PreviewCardProps) {
  const headingId = `preview-card-${card.id}`
  const cropVars = {
    '--crop-x': `${card.crop.x}%`,
    '--crop-y': `${card.crop.y}%`,
    '--crop-zoom': String(card.crop.zoom && card.crop.zoom > 1 ? card.crop.zoom : 1),
  } as CSSProperties

  return (
    <article
      aria-labelledby={headingId}
      className={['c-preview-card', card.image ? '' : 'c-preview-card--no-image']
        .filter(Boolean)
        .join(' ')}
    >
      {card.image ? (
        <div className="c-preview-card__media" style={cropVars}>
          <Image
            alt={card.image.alt}
            className="c-preview-card__image"
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            src={card.image.src}
          />
        </div>
      ) : null}
      <div className="c-preview-card__content">
        {card.eyebrow ? <span className="c-preview-card__eyebrow">{card.eyebrow}</span> : null}
        <h2 className="c-preview-card__title" id={headingId}>
          {card.title}
        </h2>
        {card.subtitle ? <p className="c-preview-card__subtitle">{card.subtitle}</p> : null}
        {card.details.length > 0 ? (
          <div className="c-preview-card__details">
            {card.details.map((line, index) => (
              <p key={index}>{line}</p>
            ))}
          </div>
        ) : null}
        {card.body ? (
          <RichText className="c-preview-card__body" converters={converters} data={card.body} />
        ) : null}
        <Button className="c-preview-card__button" external={card.external} href={card.href} variant="accent">
          {card.buttonLabel}
          {card.external ? (
            <>
              <span aria-hidden="true"> ↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </>
          ) : null}
        </Button>
      </div>
    </article>
  )
}
