'use client' // Spec 19 C1: streams live form state to the preview iframe while the editor types.

import { useCallback, useEffect, useRef } from 'react'

import { PREVIEW_READY_EVENT, PREVIEW_UPDATE_EVENT } from '@/lib/previews/bridge'

export type PreviewBridgeFrameProps<T> = {
  channel: string
  src: string
  title: string
  payload: T
  viewport?: 'desktop' | 'mobile'
  className?: string
}

/**
 * Renders an isolated `/_preview/*` iframe and posts draft edits over same-origin `postMessage`
 * (spec 19 FR-PB-13, Task C1). The iframe renders the public component with them.
 */
export function PreviewBridgeFrame<T>({
  channel,
  src,
  title,
  payload,
  viewport = 'desktop',
  className,
}: PreviewBridgeFrameProps<T>) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const latestPayload = useRef<T>(payload)

  const postUpdate = useCallback(() => {
    const win = frameRef.current?.contentWindow
    if (!win) return
    win.postMessage(
      { type: PREVIEW_UPDATE_EVENT, channel, data: latestPayload.current },
      window.location.origin,
    )
  }, [channel])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return
      const msg = event.data as { type?: string; channel?: string } | null
      if (msg?.type === PREVIEW_READY_EVENT && msg.channel === channel) postUpdate()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [channel, postUpdate])

  useEffect(() => {
    latestPayload.current = payload
    const timer = window.setTimeout(postUpdate, 60)
    return () => window.clearTimeout(timer)
  }, [payload, postUpdate])

  const frameCls = [
    'c-adm-preview-frame',
    viewport === 'mobile' ? 'c-adm-preview-frame--mobile' : 'c-adm-preview-frame--desktop',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return <iframe ref={frameRef} src={src} title={title} className={frameCls} onLoad={postUpdate} />
}
