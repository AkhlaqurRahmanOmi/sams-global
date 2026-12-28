'use client'
// Client: MotionConfig (reduced motion + default transition) is React context in the browser, and the
// --admin-motion-* tokens are read from the computed styles at runtime (spec 16, Client boundaries).

import { MotionConfig } from 'motion/react'
import { createContext, type ReactNode, useContext, useState } from 'react'

export type AdminMotion = {
  duration: number
  durationFast: number
  ease: [number, number, number, number]
  distance: string
  scale: number
}

// Fallbacks only for SSR / missing tokens; the design values live in theme.css.
const FALLBACK: AdminMotion = {
  duration: 0.22,
  durationFast: 0.15,
  ease: [0.2, 0, 0, 1],
  distance: '0.5rem',
  scale: 0.96,
}

function seconds(v: string, fallback: number): number {
  const n = parseFloat(v)
  if (Number.isNaN(n)) return fallback
  return v.trim().endsWith('ms') ? n / 1000 : n
}

function bezier(v: string, fallback: AdminMotion['ease']): AdminMotion['ease'] {
  const nums = v.match(/-?\d*\.?\d+/g)?.map(Number)
  return nums && nums.length === 4 ? (nums as AdminMotion['ease']) : fallback
}

export function readAdminMotion(): AdminMotion {
  if (typeof window === 'undefined') return FALLBACK
  const css = getComputedStyle(document.documentElement)
  const get = (name: string) => css.getPropertyValue(name).trim()
  return {
    duration: seconds(get('--admin-motion-duration'), FALLBACK.duration),
    durationFast: seconds(get('--admin-motion-duration-fast'), FALLBACK.durationFast),
    ease: bezier(get('--admin-motion-ease'), FALLBACK.ease),
    distance: get('--admin-motion-distance') || FALLBACK.distance,
    scale: parseFloat(get('--admin-motion-scale')) || FALLBACK.scale,
  }
}

const AdminMotionContext = createContext<AdminMotion>(FALLBACK)

export function useAdminMotion(): AdminMotion {
  return useContext(AdminMotionContext)
}

export function AdminMotionProvider({ children }: { children?: ReactNode }) {
  const [tokens] = useState(readAdminMotion)
  return (
    <AdminMotionContext.Provider value={tokens}>
      <MotionConfig reducedMotion="user" transition={{ duration: tokens.duration, ease: tokens.ease }}>
        {children}
      </MotionConfig>
    </AdminMotionContext.Provider>
  )
}
