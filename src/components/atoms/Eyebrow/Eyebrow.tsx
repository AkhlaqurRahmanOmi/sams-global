import type { ReactNode } from 'react'

import './Eyebrow.css'

export interface EyebrowProps {
  children: ReactNode
  className?: string
  /** `pill` (default, on dark); `plain` text on dark; `plain-dark` text on a light band (spec 17). */
  variant?: 'pill' | 'plain' | 'plain-dark'
}

export function Eyebrow({ children, className, variant = 'pill' }: EyebrowProps) {
  const classes = ['c-eyebrow', variant !== 'pill' ? `c-eyebrow--${variant}` : '', className]
    .filter(Boolean)
    .join(' ')
  return <span className={classes}>{children}</span>
}
