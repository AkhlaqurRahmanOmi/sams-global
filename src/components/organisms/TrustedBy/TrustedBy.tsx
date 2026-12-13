import type { ReactNode } from 'react'

import { LogoStrip } from '@/components/molecules/LogoStrip'
import type { PublicOrganisation } from '@/lib/organisations'

import './TrustedBy.css'

export interface TrustedByProps {
  heading: string
  logos: PublicOrganisation[]
  /** Figures under the strip; the section keeps the strip even without figures. */
  children?: ReactNode
  headingId?: string
}

/** "Trusted by institutions" (homepage and For institutions): orange rule, heading, logo strip, figures. */
export function TrustedBy({
  heading,
  logos,
  children,
  headingId = 'trusted-title',
}: TrustedByProps) {
  if (logos.length === 0 && !children) return null
  return (
    <section aria-labelledby={headingId} className="c-trusted-by">
      <div className="u-container c-trusted-by__inner">
        <div className="c-trusted-by__head">
          <span aria-hidden="true" className="c-trusted-by__rule" />
          <h2 className="c-trusted-by__heading" id={headingId}>
            {heading}
          </h2>
        </div>
        <LogoStrip organisations={logos} />
        {children}
      </div>
    </section>
  )
}
