import { CollabCard } from '@/components/molecules/CollabCard'
import { LogoTile } from '@/components/molecules/LogoTile'
import { QuoteCard } from '@/components/molecules/QuoteCard'
import { VideoTestimonial } from '@/components/molecules/VideoTestimonial'
import { StatStrip } from '@/components/organisms/StatStrip'
import { StatTiles } from '@/components/organisms/StatTiles'
import type { AboutContent } from '@/lib/about'
import type { StatSetView } from '@/lib/statistics/set'

import './AboutPartners.css'

export interface AboutPartnersProps {
  partners: AboutContent['partners']
  quotes: AboutContent['quotes']
  /** Spec 19 Stage G: published video testimonials (FR-TS-1, same rows as /what-our-partners-say/). */
  videos?: AboutContent['videos']
  devPartners: AboutContent['devPartners']
  collaborations: AboutContent['collaborations']
  className?: string
  /** Figures strip (13-statistics, slot `about`): one figure as a strip, several as tiles. */
  figures?: StatSetView
}

export function AboutPartners({
  partners,
  quotes,
  videos = [],
  devPartners,
  collaborations,
  className,
  figures,
}: AboutPartnersProps) {
  const classes = ['c-about-partners', className].filter(Boolean).join(' ')

  return (
    <section aria-labelledby="partners-title" className={classes} id="our-partners">
      <div className="u-container">
        <div className="c-about-partners__inner">
          <div className="c-about-partners__intro">
            {partners.eyebrow ? (
              <p className="c-about-partners__eyebrow">{partners.eyebrow}</p>
            ) : null}
            <h2 className="c-about-partners__heading" id="partners-title">
              {partners.heading}
            </h2>
            {partners.lead ? <p className="c-about-partners__lead">{partners.lead}</p> : null}
          </div>

          {figures && figures.count === 1 ? (
            <StatStrip item={figures.items[0]} note={figures.sharedNote || figures.items[0].note} />
          ) : null}
          {figures && figures.count > 1 ? (
            <StatTiles
              labelSuffix={(product) => ` in ${product}`}
              set={figures}
              variant="inverse"
            />
          ) : null}

          {videos.length > 0 ? (
            <div aria-labelledby="about-videos-title" className="c-about-partners__block">
              <div className="c-about-partners__subhead">
                <h3 className="c-about-partners__subheading" id="about-videos-title">
                  Video testimonials
                </h3>
                <p className="c-about-partners__sublead">
                  Videos play here only when you press Play. Use the player’s CC button for
                  captions; transcripts are under each video.
                </p>
              </div>
              <div className="c-about-partners__videos-grid">
                {videos.map((item) => (
                  <VideoTestimonial item={item} key={item.id} />
                ))}
              </div>
            </div>
          ) : null}

          {quotes.items.length > 0 ? (
            <div aria-labelledby="say-title" className="c-about-partners__block">
              <div className="c-about-partners__subhead">
                <h3 className="c-about-partners__subheading" id="say-title">
                  {quotes.heading}
                </h3>
                {quotes.intro ? <p className="c-about-partners__sublead">{quotes.intro}</p> : null}
              </div>
              <div className="c-about-partners__quotes-grid">
                {quotes.items.map((item) => (
                  <QuoteCard item={item} key={item.id} />
                ))}
              </div>
            </div>
          ) : null}

          {devPartners.organisations.length > 0 ? (
            <div className="c-about-partners__dev">
              <div className="c-about-partners__dev-copy">
                <h3 className="c-about-partners__subheading">{devPartners.heading}</h3>
                {devPartners.paragraphs.map((paragraph, index) => (
                  <p className="c-about-partners__paragraph" key={`dev-p-${index}`}>
                    {paragraph}
                  </p>
                ))}
              </div>
              <ul aria-label="Development partners" className="c-about-partners__dev-grid">
                {devPartners.organisations.map((org) => (
                  <li className="c-about-partners__dev-item" key={org.id}>
                    <LogoTile organisation={org} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {collaborations.organisations.length > 0 ? (
            <div className="c-about-partners__block c-about-partners__block--divided">
              <div className="c-about-partners__subhead">
                <h3 className="c-about-partners__subheading">{collaborations.heading}</h3>
                {collaborations.intro ? (
                  <p className="c-about-partners__sublead">{collaborations.intro}</p>
                ) : null}
              </div>
              <div className="c-about-partners__collabs-grid">
                {collaborations.organisations.map((org) => (
                  <CollabCard key={org.id} organisation={org} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
