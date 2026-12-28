import type { ReactNode } from 'react'

import './StatusPill.css'

export interface StatusPillProps {
  children: ReactNode
  tone?:
    | 'info'
    | 'upcoming'
    | 'past'
    | 'archived'
    | 'featured'
    | 'recording'
    | 'ok'
    | 'review'
    | 'alert'
    | 'neutral'
    | 'start'
  className?: string
}

export function StatusPill({ children, tone = 'info', className }: StatusPillProps) {
  const classes = ['c-status-pill', `c-status-pill--${tone}`, className].filter(Boolean).join(' ')

  return <span className={classes}>{children}</span>
}
