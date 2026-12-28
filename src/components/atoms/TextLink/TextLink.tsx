import Link from 'next/link'
import type { ReactNode } from 'react'

import { isExternalHref, isNonNextHref } from '@/lib/links'

import './TextLink.css'

export interface TextLinkProps {
  href: string
  children: ReactNode
  variant?: 'default' | 'inverse' | 'inverse-muted'
  external?: boolean
  /** Underline for a link inside running text, so colour is not the only cue (spec 18). */
  underline?: boolean
  className?: string
  ariaCurrent?: 'page'
}

export function TextLink({
  href,
  children,
  variant = 'default',
  external,
  underline = false,
  className,
  ariaCurrent,
}: TextLinkProps) {
  const classes = [
    'c-text-link',
    variant !== 'default' ? `c-text-link--${variant}` : '',
    underline ? 'c-text-link--underline' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const isExternal = external ?? isExternalHref(href)

  if (isNonNextHref(href) || isExternal) {
    return (
      <a
        aria-current={ariaCurrent}
        className={classes}
        href={href}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        target={isExternal ? '_blank' : undefined}
      >
        {children}
      </a>
    )
  }

  return (
    <Link aria-current={ariaCurrent} className={classes} href={href}>
      {children}
    </Link>
  )
}
