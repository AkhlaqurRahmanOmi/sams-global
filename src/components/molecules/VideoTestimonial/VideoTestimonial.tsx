'use client'

import Image from 'next/image'
import { useState } from 'react'

import type { PublicVideo } from '@/lib/testimonials'
import { youtubeEmbedUrl } from '@/lib/testimonials/youtube'

import './VideoTestimonial.css'

export interface VideoTestimonialProps {
  item: PublicVideo
  className?: string
}

/**
 * Video testimonial card (spec 19 Stage G, `Testimonials.dc.html`). Client component: the
 * YouTube player is inserted only after the visitor presses Play (FR-TS-9), so nothing loads
 * from YouTube's player host before then.
 */
export function VideoTestimonial({ item, className }: VideoTestimonialProps) {
  const [playing, setPlaying] = useState(false)
  const classes = ['c-video-testimonial', className].filter(Boolean).join(' ')
  const captionId = `video-testimonial-${item.id}`
  const institution = item.organisation.name
  const speakerLine = [item.speakerName, item.speakerRole].filter(Boolean).join(', ')
  const showPlayer = playing && item.available

  return (
    <figure aria-labelledby={captionId} className={classes}>
      <div className="c-video-testimonial__player">
        {showPlayer ? (
          <iframe
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="c-video-testimonial__frame"
            referrerPolicy="strict-origin-when-cross-origin"
            src={youtubeEmbedUrl(item.youtubeId)}
            title={`Video testimonial: ${institution}`}
          />
        ) : (
          <>
            <Image
              alt={item.coverAlt}
              className="c-video-testimonial__cover"
              fill
              quality={100}
              sizes="(max-width: 767px) 100vw, 40rem"
              src={item.cover.src}
            />
            {item.available ? (
              <button
                aria-label={`Play video: ${institution}${speakerLine ? `, ${speakerLine}` : ''}`}
                className="c-video-testimonial__play"
                onClick={() => setPlaying(true)}
                type="button"
              >
                <span aria-hidden="true" className="c-video-testimonial__icon">
                  <svg height="26" viewBox="0 0 24 24" width="26">
                    <path d="M8 5v14l11-7z" fill="currentColor" />
                  </svg>
                </span>
                <span aria-hidden="true" className="c-video-testimonial__label">
                  {item.duration ? `${item.duration} · ` : ''}Play video
                </span>
              </button>
            ) : (
              <p className="c-video-testimonial__gone">This video is no longer available</p>
            )}
          </>
        )}
      </div>
      <figcaption className="c-video-testimonial__body" id={captionId}>
        <div className="c-video-testimonial__head">
          <span className="c-video-testimonial__who">
            <b className="c-video-testimonial__institution">{institution}</b>
            {speakerLine ? (
              <span className="c-video-testimonial__speaker">{speakerLine}</span>
            ) : null}
          </span>
          <span className="c-video-testimonial__tag">{item.productName}</span>
        </div>
        {item.quote ? <p className="c-video-testimonial__quote">{`“${item.quote}”`}</p> : null}
        <details className="c-video-testimonial__details">
          <summary className="c-video-testimonial__summary">Read the transcript</summary>
          <p className="c-video-testimonial__transcript">{item.transcript}</p>
        </details>
        {item.available ? (
          <p className="c-video-testimonial__source">
            Plays from YouTube.{' '}
            <a
              className="c-video-testimonial__link"
              href={item.watchUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Watch on YouTube<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        ) : null}
      </figcaption>
    </figure>
  )
}
