import fs from 'node:fs'
import path from 'node:path'

import Link from 'next/link'

import './Logo.css'

export interface LogoProps {
  variant?: 'dark' | 'light'
  size?: 'header' | 'footer'
  className?: string
}

const LOGO_FILES: Record<'dark' | 'light', string> = {
  dark: 'logo-teal.png',
  light: 'logo-light.png',
}

export function Logo({ variant = 'dark', size = 'header', className }: LogoProps) {
  const fileName = LOGO_FILES[variant]
  const hasLogoFile = fs.existsSync(path.join(process.cwd(), 'public', 'brand', fileName))

  const classes = [
    'c-logo',
    variant === 'light' ? 'c-logo--light' : '',
    size === 'footer' ? 'c-logo--footer' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Link aria-label="SAMS Global home" className={classes} href="/">
      {hasLogoFile ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt="SAMS Global"
          className="c-logo__img"
          height={122}
          src={`/brand/${fileName}`}
          width={856}
        />
      ) : (
        <span className="c-logo__wordmark">SAMS Global</span>
      )}
    </Link>
  )
}
