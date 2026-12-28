import { LogoTile } from '@/components/molecules/LogoTile'
import type { PublicOrganisation } from '@/lib/organisations'

import './LogoStrip.css'

export interface LogoStripProps {
  organisations: PublicOrganisation[]
  label?: string
}

/** The shared "Trusted by institutions" strip: a logo once rights are confirmed (Q-9), else a dashed name tile. */
export function LogoStrip({ organisations, label = 'Universities using SAMS' }: LogoStripProps) {
  if (organisations.length === 0) return null
  return (
    <ul aria-label={label} className="c-logo-strip" role="list">
      {organisations.map((org) => (
        <li className="c-logo-strip__item" key={org.id}>
          <LogoTile className="c-logo-strip__tile" organisation={org} />
        </li>
      ))}
    </ul>
  )
}
