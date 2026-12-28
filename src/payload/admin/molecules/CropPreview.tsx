'use client'

import type { CSSProperties } from 'react'

export type CropPreviewProps = {
  src: string
  alt?: string
  x: number
  y: number
  zoom: number
  label?: string
  helpText?: string
}

/** 16:9 mobile crop preview (spec 19, AD-3, Task C3). */
export function CropPreview({
  src,
  alt = '',
  x,
  y,
  zoom,
  label = 'Phone crop (16:9)',
  helpText = 'This is exactly what phones show above the text. On desktop the photo sits beside the text and its shape depends on the text length and screen width: check the Desktop preview below.',
}: CropPreviewProps) {
  const vars = {
    '--crop-x': `${x}%`,
    '--crop-y': `${y}%`,
    '--crop-zoom': String(zoom),
  } as CSSProperties

  return (
    <div className="c-adm-crop-preview">
      <p className="c-adm-crop-preview__label">{label}</p>
      <div className="c-adm-crop-preview__box" style={vars}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="c-adm-crop-preview__img" />
      </div>
      {helpText ? <p className="c-adm-crop-preview__help">{helpText}</p> : null}
    </div>
  )
}
