import type { CSSProperties } from 'react'

import './ColourDot.css'

export interface ColourDotProps {
  colour: string
  size?: 'sm' | 'md'
  className?: string
}

export function ColourDot({ colour, size = 'md', className }: ColourDotProps) {
  const classes = ['c-dot', size === 'sm' ? 'c-dot--sm' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <span
      aria-hidden="true"
      className={classes}
      style={{ '--dot': colour } as CSSProperties}
    />
  )
}
