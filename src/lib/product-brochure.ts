import type { PublicBrochure } from './brochures/groups'

/** Brochure link for a product page (spec 17, QA-12/15, DP-5). Port of the design's `brochureFor`. */
export interface ProductBrochureLink {
  href: string
  /** In-practice link text: "Download the {short name} brochure". */
  label: string
  /** CTA band button text, built from the brochure title as the design does (`ProductPage.dc.html:279`). */
  ctaLabel: string
  /** True when the product has its own brochure; the in-practice link shows only then. */
  own: boolean
}

const FALLBACK_SLUG = 'sams-global'

function shortName(name: string): string {
  return name.replace(/^SAMS\s+/i, '').trim() || name
}

/** The product's own brochure, else the `sams-global` brochure, else `null`. */
export function productBrochureLink(
  product: { key: string; name: string },
  brochures: readonly PublicBrochure[],
): ProductBrochureLink | null {
  const own = brochures.find((item) => item.product?.key === product.key)
  if (own) {
    return {
      href: `/brochures/${own.slug}/`,
      label: `Download the ${shortName(product.name)} brochure`,
      ctaLabel: `Download the ${own.title.replace(/\s+brochure$/i, '').trim()} brochure`,
      own: true,
    }
  }

  const fallback = brochures.find((item) => item.slug === FALLBACK_SLUG)
  if (fallback) {
    const label = 'Download the SAMS Global brochure'
    return { href: `/brochures/${fallback.slug}/`, label, ctaLabel: label, own: false }
  }

  return null
}
