import Link from 'next/link'
import type { MouseEventHandler, ReactNode } from 'react'

import { isExternalHref, isNonNextHref } from '@/lib/links'

import { Spinner } from '../Spinner'

import './Button.css'

export interface ButtonProps {
  children: ReactNode
  href?: string
  variant?: 'primary' | 'outline' | 'accent' | 'outline-inverse'
  size?: 'md' | 'lg'
  fullWidth?: boolean
  external?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  /** Shows the spinner and `loadingLabel`; the button is disabled while true. Announce via a role="status" text. */
  loading?: boolean
  loadingLabel?: string
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>
}

export function Button({
  children,
  href,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  external,
  className,
  type = 'button',
  disabled = false,
  loading = false,
  loadingLabel,
  onClick,
}: ButtonProps) {
  const classes = [
    'c-button',
    `c-button--${variant}`,
    `c-button--${size}`,
    fullWidth ? 'c-button--full' : '',
    loading ? 'c-button--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (href) {
    const isExternal = external ?? isExternalHref(href)

    if (isNonNextHref(href) || isExternal) {
      return (
        <a
          className={classes}
          href={href}
          onClick={onClick}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          target={isExternal ? '_blank' : undefined}
        >
          {children}
        </a>
      )
    }

    return (
      <Link className={classes} href={href} onClick={onClick}>
        {children}
      </Link>
    )
  }

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      type={type}
    >
      {loading ? (
        <>
          <Spinner size="sm" />
          {loadingLabel ?? children}
        </>
      ) : (
        children
      )}
    </button>
  )
}
