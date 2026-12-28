'use client' // Spec 20 CF-06: IntersectionObserver, requestAnimationFrame and the reduced-motion setting need the browser.

import { useEffect, useRef, useState } from 'react'

import { countUpText } from '@/lib/statistics/count-up'
import type { StatFormat } from '@/lib/statistics/format'

import './CountUp.css'

export interface CountUpProps {
  value: number
  format: StatFormat | string
  /** The final text. The server renders it, and the count always ends on it. */
  display: string
}

const VISIBLE_SHARE = 0.3
const FALLBACK_MS = 1400

/** `--duration-count-up` from theme.css; browsers may return it in ms or s. */
function durationOf(element: Element): number {
  const raw = getComputedStyle(element).getPropertyValue('--duration-count-up').trim()
  const amount = Number.parseFloat(raw)
  if (!Number.isFinite(amount)) return FALLBACK_MS
  return raw.endsWith('ms') ? amount : amount * 1000
}

/**
 * Counts a figure up from 0 once, when it scrolls into view. A figure already on screen at load keeps
 * its final value, so it never flashes. Without JavaScript or with reduced motion nothing changes.
 */
export function CountUp({ value, format, display }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [counting, setCounting] = useState<string | null>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let armed = false

    const run = () => {
      const duration = durationOf(element)
      let start: number | null = null
      const tick = (now: number) => {
        start ??= now
        const progress = Math.min(1, (now - start) / duration)
        if (progress < 1) {
          setCounting(countUpText({ value, format }, progress))
          frame = requestAnimationFrame(tick)
        } else {
          setCounting(null)
        }
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!armed) {
          const { top, bottom } = entry.boundingClientRect
          if (bottom > 0 && top < window.innerHeight) {
            observer.disconnect()
            return
          }
          armed = true
          setCounting(countUpText({ value, format }, 0))
          return
        }
        if (entry.intersectionRatio >= VISIBLE_SHARE) {
          observer.disconnect()
          run()
        }
      },
      { threshold: VISIBLE_SHARE },
    )
    observer.observe(element)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      setCounting(null)
    }
  }, [value, format])

  return (
    <span className="c-count-up" ref={ref}>
      {counting === null ? (
        display
      ) : (
        <>
          <span className="c-count-up__final">{display}</span>
          <span className="c-count-up__now">{counting}</span>
        </>
      )}
    </span>
  )
}
