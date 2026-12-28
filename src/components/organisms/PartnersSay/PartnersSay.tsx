import { QuoteCard } from '@/components/molecules/QuoteCard'
import { VideoTestimonial } from '@/components/molecules/VideoTestimonial'
import type { PublishedTestimonials } from '@/lib/testimonials'

import './PartnersSay.css'

export interface PartnersSayProps {
  testimonials: PublishedTestimonials
  className?: string
}

/**
 * `/what-our-partners-say/` body (spec 19 Stage G, `Testimonials.dc.html`). Page copy lives in
 * code, as in the design; the testimonials are the same published rows as About (FR-TS-1).
 */
export function PartnersSay({ testimonials, className }: PartnersSayProps) {
  const { quotes, videos } = testimonials
  const classes = ['c-partners-say', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <section aria-labelledby="partners-say-title" className="c-partners-say__intro">
        <div className="u-container c-partners-say__wrap c-partners-say__wrap--intro">
          <p className="c-partners-say__eyebrow">Our partners</p>
          <h1 className="c-partners-say__title" id="partners-say-title">
            What our Partners Say
          </h1>
          <p className="c-partners-say__intro-lead">Universities using SAMS, in their own words.</p>
        </div>
      </section>

      {videos.length > 0 ? (
        <section
          aria-labelledby="partners-say-videos-title"
          className="c-partners-say__section c-partners-say__section--divided"
        >
          <div className="u-container c-partners-say__wrap">
            <div className="c-partners-say__head">
              <h2 className="c-partners-say__heading" id="partners-say-videos-title">
                Video testimonials
              </h2>
              <p className="c-partners-say__lead">
                Videos play here only when you press Play. Use the player’s CC button for
                captions; transcripts are under each video.
              </p>
            </div>
            <div className="c-partners-say__videos">
              {videos.map((item) => (
                <VideoTestimonial item={item} key={item.id} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="partners-say-quotes-title" className="c-partners-say__section">
        <div className="u-container c-partners-say__wrap">
          <div className="c-partners-say__head">
            <h2 className="c-partners-say__heading" id="partners-say-quotes-title">
              From the teams using SAMS
            </h2>
            <p className="c-partners-say__lead">Quoted as each institution approved them.</p>
          </div>
          {quotes.length > 0 ? (
            <div className="c-partners-say__quotes">
              {quotes.map((item) => (
                <QuoteCard item={item} key={item.id} />
              ))}
            </div>
          ) : (
            <p className="c-partners-say__lead">No testimonials are published yet.</p>
          )}
        </div>
      </section>
    </div>
  )
}
