import type { ReactNode } from 'react'

import { Button } from '@/components/atoms/Button'
import { LogoStrip } from '@/components/molecules/LogoStrip'
import type { PublicOrganisation } from '@/lib/organisations'

import './TrustedBy.css'

export interface TrustedByProps {
  heading: string
  logos: PublicOrganisation[]
  /** Figures under the strip; the section keeps the strip even without figures. */
  children?: ReactNode
  headingId?: string
  /** Pill beside the heading, e.g. "What our Partners Say →" (prototype `tb-pill`). */
  link?: { href: string; label: string }
}

/** "What our Partners Say →" goes to the testimonials page (spec 20 CF-07, client feedback 2026-12-22). */
export const PARTNERS_LINK = { href: '/what-our-partners-say/', label: 'What our Partners Say' }

/** "Trusted by institutions" (homepage and For institutions): orange rule, heading, logo strip, figures. */
export function TrustedBy({
  heading,
  logos,
  children,
  headingId = 'trusted-title',
  link,
}: TrustedByProps) {
  if (logos.length === 0 && !children) return null
  return (
    <section aria-labelledby={headingId} className="c-trusted-by">
      <div className="u-container c-trusted-by__inner">
        <div className="c-trusted-by__head">
          <span aria-hidden="true" className="c-trusted-by__rule" />
          <div className="c-trusted-by__title-row">
            <h2 className="c-trusted-by__heading" id={headingId}>
              {heading}
            </h2>
            {link ? (
              <Button className="c-trusted-by__link" href={link.href} variant="outline">
                {link.label} <span aria-hidden="true">→</span>
              </Button>
            ) : null}
          </div>
        </div>
        <LogoStrip organisations={logos} />
        {children}
      </div>
    </section>
  )
}
