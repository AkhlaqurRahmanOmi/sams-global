import Link from 'next/link'
import type { ReactNode } from 'react'

import { isExternalHref, isNonNextHref } from '@/lib/links'

import './TextLink.css'

export interface TextLinkProps {
  href: string
  children: ReactNode
  variant?: 'default' | 'inverse' | 'inverse-muted'
  external?: boolean
  className?: string
  ariaCurrent?: 'page'
}

export function TextLink({
  href,
  children,
  variant = 'default',
  external,
  className,
  ariaCurrent,
}: TextLinkProps) {
  const classes = [
    'c-text-link',
    variant !== 'default' ? `c-text-link--${variant}` : '',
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
