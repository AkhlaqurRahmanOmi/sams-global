'use client'

import type { ReactNode } from 'react'

import { Button } from '../atoms/Button'

export type EditorWithPreviewProps = {
  children: ReactNode
  preview: ReactNode
  previewHeading: string
  previewSubtitle?: string
  showPreview?: boolean
  showViewportSwitch?: boolean
  viewport?: 'desktop' | 'mobile'
  onViewportChange?: (viewport: 'desktop' | 'mobile') => void
  tone?: 'surface' | 'brand'
  className?: string
}

/**
 * Reusable two-column editor + live preview layout (spec 19, Task C1).
 * Main form on the left; sticky preview card on the right (below on phones).
 */
export function EditorWithPreview({
  children,
  preview,
  previewHeading,
  previewSubtitle,
  showPreview = true,
  showViewportSwitch = false,
  viewport = 'desktop',
  onViewportChange,
  tone = 'surface',
  className,
}: EditorWithPreviewProps) {
  const cls = [
    'c-adm-ed-preview',
    !showPreview ? 'c-adm-ed-preview--single' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const asideCls = [
    'c-adm-ed-preview__aside',
    tone === 'brand' ? 'c-adm-ed-preview__aside--brand' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={cls}>
      <div className="c-adm-ed-preview__form">{children}</div>
      {showPreview ? (
        <aside className={asideCls} aria-label={previewHeading}>
          <div className="c-adm-ed-preview__head">
            <div className="c-adm-ed-preview__titles">
              <p className="c-adm-ed-preview__heading">{previewHeading}</p>
              {previewSubtitle ? (
                <span className="c-adm-ed-preview__sub">{previewSubtitle}</span>
              ) : null}
            </div>
            {showViewportSwitch && onViewportChange ? (
              <div className="c-adm-ed-preview__dev-group" role="group" aria-label="Preview size">
                <Button
                  size="sm"
                  variant={viewport === 'desktop' ? 'primary' : 'secondary'}
                  aria-pressed={viewport === 'desktop'}
                  onClick={() => onViewportChange('desktop')}
                >
                  Desktop
                </Button>
                <Button
                  size="sm"
                  variant={viewport === 'mobile' ? 'primary' : 'secondary'}
                  aria-pressed={viewport === 'mobile'}
                  onClick={() => onViewportChange('mobile')}
                >
                  Mobile
                </Button>
              </div>
            ) : null}
          </div>
          <div className="c-adm-ed-preview__body">{preview}</div>
        </aside>
      ) : null}
    </div>
  )
}
