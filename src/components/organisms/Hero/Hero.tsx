import type { ReactNode } from 'react'

import { Eyebrow } from '@/components/atoms/Eyebrow'
import { Breadcrumb, type BreadcrumbItem } from '@/components/molecules/Breadcrumb'
import { HeroActions } from '@/components/molecules/HeroActions'
import { HeroPicture } from '@/components/molecules/HeroPicture'
import { MQ_MD } from '@/lib/breakpoints'
import type { HeroButton, HeroData } from '@/lib/hero'

import './Hero.css'

export interface HeroProps {
  hero: HeroData
  breadcrumb?: BreadcrumbItem[]
  badge?: ReactNode
  subtitle?: string | null
  titleId?: string
  /** Outline buttons after the hero's own two (spec 18: CRM only). */
  extraButtons?: ReadonlyArray<HeroButton>
  className?: string
  children?: ReactNode
}

export function Hero({
  hero,
  breadcrumb,
  badge,
  subtitle,
  titleId = 'hero-title',
  extraButtons,
  className,
  children,
}: HeroProps) {
  const desktopImage = hero.desktopImage ?? hero.phoneImage
  const phoneImage = hero.phoneImage ?? hero.desktopImage
  const hasImage = Boolean(desktopImage && phoneImage)

  const classes = [
    'c-hero',
    hero.layout === 'narrow' ? 'c-hero--narrow' : '',
    hero.key === 'home' ? 'c-hero--home' : '',
    hasImage ? '' : 'c-hero--noimg',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const desktopSizes = hero.layout === 'narrow' ? `${MQ_MD} 64vw, 100vw` : `${MQ_MD} 70vw, 100vw`

  return (
    <section aria-labelledby={titleId} className={classes}>
      {hasImage && desktopImage && phoneImage ? (
        <div className="c-hero__picture-wrap">
          <HeroPicture
            className="c-hero__picture"
            crop={hero.crop}
            desktopImage={desktopImage}
            desktopSizes={desktopSizes}
            phoneImage={phoneImage}
          />
          <div aria-hidden="true" className="c-hero__shade" />
        </div>
      ) : null}
      <div className="c-hero__in">
        <div className="c-hero__copy">
          {breadcrumb && breadcrumb.length > 0 ? (
            <Breadcrumb items={breadcrumb} variant="inverse" />
          ) : null}
          {badge ?? (hero.eyebrow ? <Eyebrow>{hero.eyebrow}</Eyebrow> : null)}
          <h1 className="c-hero__title" id={titleId}>
            {hero.headline}
          </h1>
          {subtitle ? <p className="c-hero__subtitle">{subtitle}</p> : null}
          {hero.intro ? <p className="c-hero__intro">{hero.intro}</p> : null}
          <HeroActions
            extraButtons={extraButtons}
            primary={hero.primary}
            secondary={hero.secondary}
          />
          {hero.note ? <p className="c-hero__note">{hero.note}</p> : null}
          {children}
        </div>
      </div>
    </section>
  )
}
