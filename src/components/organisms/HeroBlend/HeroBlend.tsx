import { Eyebrow } from '@/components/atoms/Eyebrow'
import { HeroActions } from '@/components/molecules/HeroActions'
import { HeroPicture } from '@/components/molecules/HeroPicture'
import { MQ_MD } from '@/lib/breakpoints'
import type { HeroData } from '@/lib/hero'

import './HeroBlend.css'

export interface HeroBlendProps {
  hero: HeroData
  titleId?: string
  className?: string
}

export function HeroBlend({ hero, titleId = 'hero-title', className }: HeroBlendProps) {
  const desktopImage = hero.desktopImage ?? hero.phoneImage
  const phoneImage = hero.phoneImage ?? hero.desktopImage
  const hasImage = Boolean(desktopImage && phoneImage)

  const classes = ['c-hero-blend', hasImage ? '' : 'c-hero-blend--noimg', className]
    .filter(Boolean)
    .join(' ')

  return (
    <section aria-labelledby={titleId} className={classes}>
      <div className="c-hero-blend__text">
        <div className="c-hero-blend__inner">
          {hero.eyebrow ? <Eyebrow>{hero.eyebrow}</Eyebrow> : null}
          <h1 className="c-hero-blend__title" id={titleId}>
            {hero.headline}
          </h1>
          {hero.intro ? <p className="c-hero-blend__intro">{hero.intro}</p> : null}
          <HeroActions primary={hero.primary} secondary={hero.secondary} />
          {hero.note ? <p className="c-hero-blend__note">{hero.note}</p> : null}
        </div>
      </div>
      {hasImage && desktopImage && phoneImage ? (
        <div className="c-hero-blend__photo">
          <HeroPicture
            className="c-hero-blend__picture"
            crop={hero.crop}
            desktopImage={desktopImage}
            desktopSizes={`${MQ_MD} 50vw, 100vw`}
            phoneImage={phoneImage}
          />
          <div aria-hidden="true" className="c-hero-blend__fade" />
        </div>
      ) : null}
    </section>
  )
}
