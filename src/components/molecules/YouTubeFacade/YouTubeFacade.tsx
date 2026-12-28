'use client'

import { useState } from 'react'

import { youtubeEmbedUrl, youtubeWatchUrl } from '@/lib/events/youtube'

import './YouTubeFacade.css'

export interface YouTubeFacadeProps {
  videoId: string
  title: string
  className?: string
}

export function YouTubeFacade({ videoId, title, className }: YouTubeFacadeProps) {
  const [loaded, setLoaded] = useState(false)
  const classes = ['c-youtube-facade', className].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      <div className="c-youtube-facade__stage">
        {loaded ? (
          <iframe
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="c-youtube-facade__frame"
            referrerPolicy="strict-origin-when-cross-origin"
            src={youtubeEmbedUrl(videoId)}
            title={title}
          />
        ) : (
          <button
            className="c-youtube-facade__poster"
            onClick={() => setLoaded(true)}
            type="button"
          >
            <span aria-hidden="true" className="c-youtube-facade__play">
              ▶
            </span>
            <span>Watch the recording</span>
          </button>
        )}
      </div>
      <a
        className="c-youtube-facade__external"
        href={youtubeWatchUrl(videoId)}
        rel="noopener"
        target="_blank"
      >
        Watch on YouTube <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  )
}
