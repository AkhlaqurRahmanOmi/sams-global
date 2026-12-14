import type { ReactNode } from 'react'

import './Eyebrow.css'

export interface EyebrowProps {
  children: ReactNode
  className?: string
}

export function Eyebrow({ children, className }: EyebrowProps) {
  const classes = ['c-eyebrow', className].filter(Boolean).join(' ')
  return <span className={classes}>{children}</span>
}
