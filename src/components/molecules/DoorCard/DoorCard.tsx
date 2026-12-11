import Link from 'next/link'
import type { ReactNode } from 'react'

import { Icon } from '@/components/atoms/Icon'
import { isExternalHref, isNonNextHref } from '@/lib/links'

import './DoorCard.css'

export interface DoorCardProps {
  label: string
  text: string
  href: string
  className?: string
}

export function DoorCard({ label, text, href, className }: DoorCardProps) {
  const classes = ['c-door-card', className].filter(Boolean).join(' ')
  const isExternal = isExternalHref(href)

  const content = (
    <>
      <span className="c-door-card__head">
        <span className="c-door-card__label">{label}</span>
        <span aria-hidden="true" className="c-door-card__arrow">
          <Icon name="arrow-right" size="md" />
        </span>
      </span>
      <span className="c-door-card__text">{text}</span>
    </>
  )

  if (isNonNextHref(href) || isExternal) {
    return (
      <a
        className={classes}
        href={href}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        target={isExternal ? '_blank' : undefined}
      >
        {content}
      </a>
    )
  }

  return (
    <Link className={classes} href={href}>
      {content}
    </Link>
  )
}

export interface DoorCardGridProps {
  children: ReactNode
  className?: string
}

export function DoorCardGrid({ children, className }: DoorCardGridProps) {
  const classes = ['c-door-card-grid', className].filter(Boolean).join(' ')
  return <div className={classes}>{children}</div>
}
