import Image from 'next/image'

import type { PublicOrganisation } from '@/lib/organisations'

import './LogoTile.css'

export interface LogoTileProps {
  organisation: PublicOrganisation
  className?: string
}

export function LogoTile({ organisation, className }: LogoTileProps) {
  const logo = organisation.logo
  const classes = ['c-logo-tile', logo ? '' : 'c-logo-tile--name', className]
    .filter(Boolean)
    .join(' ')

  if (logo) {
    return (
      <div className={classes}>
        <Image
          alt={logo.alt}
          className="c-logo-tile__img"
          height={logo.height}
          src={logo.src}
          width={logo.width}
        />
      </div>
    )
  }

  return (
    <div aria-label={organisation.name} className={classes} role="img">
      <span className="c-logo-tile__name">{organisation.name}</span>
    </div>
  )
}
