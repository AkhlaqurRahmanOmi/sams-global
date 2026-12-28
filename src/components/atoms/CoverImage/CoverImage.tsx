import Image from 'next/image'

import type { PublicBrochureCover } from '@/lib/brochures/groups'

import './CoverImage.css'

export interface CoverImageProps {
  cover: PublicBrochureCover | null
  productName: string
  size?: 'card' | 'featured' | 'detail'
  priority?: boolean
  className?: string
}

export function CoverImage({
  cover,
  productName,
  size = 'card',
  priority = false,
  className,
}: CoverImageProps) {
  const classes = ['c-cover-image', `c-cover-image--${size}`, className].filter(Boolean).join(' ')

  if (cover) {
    return (
      <Image
        alt={cover.alt}
        className={classes}
        height={cover.height}
        priority={priority}
        src={cover.src}
        width={cover.width}
      />
    )
  }

  return (
    <div aria-hidden="true" className={`${classes} c-cover-image--placeholder`}>
      <span className="c-cover-image__label">{productName}</span>
    </div>
  )
}
