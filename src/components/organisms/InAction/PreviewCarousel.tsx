'use client' // Spec 15: rotation, step timers, pause, reduced-motion and visibility listeners need the browser.

import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { PreviewPanel, type PreviewPanelLogo } from '@/components/molecules/PreviewPanel'
import { PREVIEW_FINAL_STEP, type PreviewKey, type ProductPreviewsData } from '@/lib/previews/types'
import { buildPreviewView, dwell, stepDelay } from '@/lib/previews/view'

export interface PreviewSlide {
  key: PreviewKey
  label: string
  accent: CSSProperties
  logo: PreviewPanelLogo | null
  /** Server-rendered intro copy and "In practice" example for this product. */
  intro: ReactNode
  example: ReactNode
}

export interface PreviewCarouselProps {
  heading: ReactNode
  slides: PreviewSlide[]
  data: ProductPreviewsData
  initialKey: PreviewKey
  /** The visitor arrived with `?preview=`: treat it as a pick, so nothing rotates. */
  initiallyPicked: boolean
}

const PANEL_ID = 'in-action-panel'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const subscribeNothing = () => () => {}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const media = window.matchMedia(REDUCED_MOTION)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const tabId = (key: PreviewKey) => `in-action-tab-${key}`

/**
 * The server renders the selected panel in its final state (step 7) with link tabs, which works without
 * JavaScript. After hydration this adds rotation, the step animation, Pause/Resume, Replay and a real
 * ARIA tablist. It stops rotating when the visitor picks a tab, presses Pause, focuses inside the
 * section or hides the page, and does nothing under `prefers-reduced-motion`.
 */
export function PreviewCarousel({
  heading,
  slides,
  data,
  initialKey,
  initiallyPicked,
}: PreviewCarouselProps) {
  const [active, setActive] = useState<PreviewKey>(initialKey)
  const [step, setStep] = useState(PREVIEW_FINAL_STEP)
  const [paused, setPaused] = useState(true)
  const [picked, setPicked] = useState(initiallyPicked)
  // False on the server and during hydration, so the first client render matches the server HTML.
  const enhanced = useSyncExternalStore(subscribeNothing, () => true, () => false)
  const reduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false)

  const rotateTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stepTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tabRefs = useRef<Partial<Record<PreviewKey, HTMLAnchorElement | null>>>({})
  const scheduleRef = useRef<(key: PreviewKey) => void>(() => {})

  const order = slides.map((slide) => slide.key)

  const clearRotate = () => {
    if (rotateTimer.current) clearTimeout(rotateTimer.current)
    rotateTimer.current = null
  }
  const clearStep = () => {
    if (stepTimer.current) clearTimeout(stepTimer.current)
    stepTimer.current = null
  }

  const playSequence = useCallback(() => {
    clearStep()
    if (prefersReducedMotion()) {
      setStep(PREVIEW_FINAL_STEP)
      return
    }
    setStep(0)
    const run = (next: number) => {
      stepTimer.current = setTimeout(() => {
        setStep(next)
        if (next < PREVIEW_FINAL_STEP) run(next + 1)
      }, stepDelay(next))
    }
    run(1)
  }, [])

  const schedule = useCallback(
    (key: PreviewKey) => {
      clearRotate()
      rotateTimer.current = setTimeout(() => {
        const next = order[(order.indexOf(key) + 1) % order.length] ?? key
        setActive(next)
        playSequence()
        scheduleRef.current(next)
      }, dwell(key))
    },
    // `order` comes from props and does not change for the page's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playSequence],
  )

  useEffect(() => {
    scheduleRef.current = schedule
  }, [schedule])

  const stopRotation = useCallback(() => {
    clearRotate()
    setPaused(true)
  }, [])

  // Start after hydration (deferred one tick), unless the visitor picked a product or prefers less motion.
  useEffect(() => {
    const start = setTimeout(() => {
      if (!prefersReducedMotion() && !initiallyPicked) {
        setPaused(false)
        playSequence()
        schedule(initialKey)
      }
    }, 0)

    const halt = () => {
      clearRotate()
      clearStep()
      setStep(PREVIEW_FINAL_STEP)
      setPaused(true)
    }
    const media = window.matchMedia(REDUCED_MOTION)
    const onMotionChange = () => {
      if (media.matches) halt()
    }
    const onVisibility = () => {
      if (document.hidden) halt()
    }

    media.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearTimeout(start)
      media.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', onVisibility)
      clearRotate()
      clearStep()
    }
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const select = (key: PreviewKey, focus = false) => {
    clearRotate()
    setPaused(true)
    setPicked(true)
    setActive(key)
    playSequence()
    if (focus) tabRefs.current[key]?.focus()
  }

  const onTabClick = (event: MouseEvent<HTMLAnchorElement>, key: PreviewKey) => {
    event.preventDefault()
    select(key)
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    const index = order.indexOf(active)
    const last = order.length - 1
    const target =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? order[index === last ? 0 : index + 1]
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? order[index === 0 ? last : index - 1]
          : event.key === 'Home'
            ? order[0]
            : event.key === 'End'
              ? order[last]
              : undefined
    if (target) {
      event.preventDefault()
      select(target, true)
    }
  }

  const togglePause = () => {
    if (paused) {
      setPaused(false)
      schedule(active)
    } else {
      stopRotation()
    }
  }

  const slide = slides.find((item) => item.key === active) ?? slides[0]
  const view = buildPreviewView(active, data, step)
  const rotating = enhanced && !paused && !reduced

  const controls = enhanced ? (
    <>
      <span>
        {!reduced ? (
          <button className="c-in-action__control" onClick={playSequence} type="button">
            Replay demo
          </button>
        ) : null}
      </span>
      {!reduced ? (
        <button
          aria-pressed={paused}
          className="c-in-action__control"
          data-rotation-toggle=""
          onClick={togglePause}
          type="button"
        >
          {paused ? 'Resume rotation' : 'Pause rotation'}
        </button>
      ) : null}
    </>
  ) : null

  return (
    <div
      className="u-container c-in-action__grid"
      // Focus anywhere inside stops rotation (WCAG 2.2.2).
      onFocus={(event) => {
        // The Pause button handles itself; stopping here first would make its click resume rotation.
        if (rotating && !(event.target as HTMLElement).closest('[data-rotation-toggle]')) stopRotation()
      }}
      style={slide.accent}
    >
      <div className="c-in-action__intro">
        {heading}
        {slide.intro}
      </div>

      <div className="c-in-action__visual">
        <div aria-label="Product previews" className="c-in-action__tabs" role="tablist">
          {slides.map((item) => {
            const selected = item.key === active
            return (
              <a
                aria-controls={PANEL_ID}
                aria-selected={selected}
                className="c-in-action__tab"
                href={`/?preview=${item.key}#in-action`}
                id={tabId(item.key)}
                key={item.key}
                onClick={(event) => onTabClick(event, item.key)}
                onKeyDown={onTabKeyDown}
                ref={(node) => {
                  tabRefs.current[item.key] = node
                }}
                role="tab"
                style={item.accent}
                // Roving focus only once the tablist keys work; without JS every tab is a normal link.
                tabIndex={enhanced && !selected ? -1 : undefined}
              >
                {item.label}
              </a>
            )
          })}
        </div>
        <PreviewPanel
          controls={controls}
          id={PANEL_ID}
          labelledBy={tabId(active)}
          live={picked && !rotating ? 'polite' : 'off'}
          logo={slide.logo}
          role="tabpanel"
          view={view}
        />
      </div>

      <div className="c-in-action__example">{slide.example}</div>
    </div>
  )
}
