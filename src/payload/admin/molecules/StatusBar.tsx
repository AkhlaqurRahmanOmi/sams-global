'use client'
// Client: sticky editor bar that triggers save/publish/preview actions and announces live status.

import type { ReactNode } from 'react'

import { Button } from '../atoms/Button'
import { Pill, type PillTone } from '../atoms/Pill'

export type StatusBarProps = {
  title: string
  statusLabel?: string
  statusTone?: PillTone
  detail?: string
  actions?: ReactNode
  saving?: boolean
  canDiscard?: boolean
  canSaveDraft?: boolean
  canPublish?: boolean
  publishDisabledReason?: string
  previewActive?: boolean
  previewLabel?: string
  onDiscard?: () => void
  onSaveDraft?: () => void
  onTogglePreview?: () => void
  onPublish?: () => void
  className?: string
}

/** Sticky editor status bar: bottom on phones, top on tablet/desktop (plan.md Phone layout). */
export function StatusBar({
  title,
  statusLabel,
  statusTone = 'pending',
  detail,
  actions,
  saving = false,
  canDiscard = false,
  canSaveDraft = true,
  canPublish = true,
  publishDisabledReason,
  previewActive,
  previewLabel,
  onDiscard,
  onSaveDraft,
  onTogglePreview,
  onPublish,
  className,
}: StatusBarProps) {
  return (
    <div
      className={`c-adm-statusbar${className ? ` ${className}` : ''}`}
      role="region"
      aria-label="Document status and actions"
    >
      <div className="c-adm-statusbar__info">
        <div className="c-adm-statusbar__title-row">
          <p className="c-adm-statusbar__title">{title}</p>
          {statusLabel ? <Pill tone={statusTone}>{statusLabel}</Pill> : null}
        </div>
        {detail ? (
          <p className="c-adm-statusbar__detail" aria-live="polite">
            {detail}
          </p>
        ) : null}
      </div>

      <div className="c-adm-statusbar__actions">
        {actions ?? (
          <>
            {canDiscard && onDiscard ? (
              <Button variant="quiet" onClick={onDiscard} disabled={saving}>
                Discard changes
              </Button>
            ) : null}
            {onSaveDraft ? (
              <Button
                variant="secondary"
                onClick={onSaveDraft}
                disabled={saving || !canSaveDraft}
              >
                {saving ? 'Saving…' : 'Save draft'}
              </Button>
            ) : null}
            {onTogglePreview ? (
              <Button
                variant="secondary"
                aria-pressed={previewActive}
                onClick={onTogglePreview}
                disabled={saving}
              >
                {previewLabel ?? (previewActive ? 'Previewing draft' : 'Preview')}
              </Button>
            ) : null}
            {onPublish ? (
              <Button
                variant="primary"
                onClick={onPublish}
                disabled={saving || !canPublish}
                title={!canPublish ? publishDisabledReason : undefined}
              >
                Publish
              </Button>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
