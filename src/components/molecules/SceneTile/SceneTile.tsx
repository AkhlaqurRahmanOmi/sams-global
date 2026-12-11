import { SceneIllustration } from '@/components/atoms/SceneIllustration'
import type { AgencyTileItem } from '@/lib/audience'

import './SceneTile.css'

export interface SceneTileProps {
  item: AgencyTileItem
  className?: string
}

export function SceneTile({ item, className }: SceneTileProps) {
  const classes = ['c-scene-tile', className].filter(Boolean).join(' ')

  return (
    <li className={classes}>
      <SceneIllustration className="c-scene-tile__art" scene={item.illustration} />
      <div className="c-scene-tile__body">
        <h3 className="c-scene-tile__heading">{item.heading}</h3>
        <p className="c-scene-tile__text">{item.text}</p>
      </div>
    </li>
  )
}
