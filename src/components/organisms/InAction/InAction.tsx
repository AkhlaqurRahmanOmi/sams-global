import type { CSSProperties } from 'react'

import { ProductIllustration } from '@/components/atoms/ProductIllustration'
import { PREVIEW_ORDER, type PreviewKey, type ProductPreviewsData } from '@/lib/previews/types'
import type { ShellProduct } from '@/lib/site-shell'

import { PreviewCarousel, type PreviewSlide } from './PreviewCarousel'

import './InAction.css'

export interface InActionProps {
  heading: string
  products: ShellProduct[]
  previews: ProductPreviewsData
  /** From `?preview=`; null when the visitor didn't pick one. */
  selectedKey: string | null
  headingId?: string
}

const isPreviewKey = (key: string | null): key is PreviewKey =>
  key !== null && (PREVIEW_ORDER as readonly string[]).includes(key)

/**
 * "See SAMS in action" (spec 15): product intro and "In practice" example on the left, the sample-data
 * preview panel on the right. Server-rendered; `PreviewCarousel` adds rotation and the animation.
 */
export function InAction({
  heading,
  products,
  previews,
  selectedKey,
  headingId = 'in-action-title',
}: InActionProps) {
  const slides: PreviewSlide[] = PREVIEW_ORDER.flatMap((key) => {
    const product = products.find((item) => item.key === key)
    if (!product) return []
    const introOverride = previews[key].homepageIntro
    const introHeading = introOverride?.heading || product.preview.heading
    const introText = introOverride?.introduction || product.preview.text
    const introExample = introOverride?.example || product.preview.example

    return [
      {
        key,
        label: product.name,
        accent: {
          '--accent-main': product.accent.main,
          '--accent-text': product.accent.text,
          '--accent-tint': product.accent.tint,
          '--accent-line': product.accent.line,
          '--accent-on': product.accent.on,
        } as CSSProperties,
        logo: product.logo,
        intro: (
          <div className="c-in-action__copy">
            <span className="c-in-action__product-name">{product.name}</span>
            {introHeading ? (
              <h3 className="c-in-action__subheading">{introHeading}</h3>
            ) : null}
            {introText ? <p className="c-in-action__text">{introText}</p> : null}
          </div>
        ),
        example: (
          <>
            <p className="c-in-action__example-kicker">In practice</p>
            {introExample ? (
              <p className="c-in-action__example-text">{introExample}</p>
            ) : null}
            <ProductIllustration className="c-in-action__illus" productKey={key} />
          </>
        ),
      },
    ]
  })

  if (slides.length === 0) {
    return null
  }

  const picked = isPreviewKey(selectedKey) && slides.some((slide) => slide.key === selectedKey)
  const initialKey = picked ? (selectedKey as PreviewKey) : slides[0].key
  const hrefs = Object.fromEntries(
    products.map((product) => [product.key, `/products/${product.slug}/`]),
  ) as Partial<Record<PreviewKey, string>>
  const data: ProductPreviewsData = {
    pay: { ...previews.pay, href: hrefs.pay ?? previews.pay.href },
    manage: { ...previews.manage, href: hrefs.manage ?? previews.manage.href },
    planner: { ...previews.planner, href: hrefs.planner ?? previews.planner.href },
    crm: { ...previews.crm, href: hrefs.crm ?? previews.crm.href },
  }

  return (
    <section aria-labelledby={headingId} className="c-in-action" id="in-action">
      <PreviewCarousel
        data={data}
        heading={
          <h2 className="c-in-action__heading" id={headingId}>
            {heading}
          </h2>
        }
        initialKey={initialKey}
        initiallyPicked={picked}
        slides={slides}
      />
    </section>
  )
}
