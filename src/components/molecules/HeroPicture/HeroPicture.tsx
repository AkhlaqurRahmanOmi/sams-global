import { getImageProps } from 'next/image'
import type { CSSProperties } from 'react'

import { MQ_MD } from '@/lib/breakpoints'
import type { HeroCrop, HeroImage } from '@/lib/hero'

import './HeroPicture.css'

export interface HeroPictureProps {
  desktopImage: HeroImage
  phoneImage: HeroImage
  crop: HeroCrop
  desktopSizes?: string
  className?: string
}

export function HeroPicture({
  desktopImage,
  phoneImage,
  crop,
  desktopSizes = `${MQ_MD} 70vw, 100vw`,
  className,
}: HeroPictureProps) {
  const {
    props: { sizes: desktopSourceSizes, srcSet: desktopSrcSet },
  } = getImageProps({
    alt: desktopImage.alt,
    height: desktopImage.height,
    loading: 'eager',
    quality: 100,
    sizes: desktopSizes,
    src: desktopImage.src,
    width: desktopImage.width,
  })

  const {
    props: { style: _phoneStyle, ...phoneImgProps },
  } = getImageProps({
    alt: phoneImage.alt,
    height: phoneImage.height,
    loading: 'eager',
    quality: 100,
    sizes: '100vw',
    src: phoneImage.src,
    width: phoneImage.width,
  })

  const pictureClasses = ['c-hero-picture', className].filter(Boolean).join(' ')
  const cropStyle = {
    '--crop-x': `${crop.x}%`,
    '--crop-y': `${crop.y}%`,
    '--crop-zoom': String(crop.zoom),
  } as CSSProperties

  return (
    <picture className={pictureClasses}>
      <source media={MQ_MD} sizes={desktopSourceSizes} srcSet={desktopSrcSet} />
      <img
        {...phoneImgProps}
        alt={phoneImgProps.alt}
        className="c-hero-picture__img"
        fetchPriority="high"
        style={cropStyle}
      />
    </picture>
  )
}
