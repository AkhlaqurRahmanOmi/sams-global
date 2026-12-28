'use client' // Spec 19 C1: the preview iframe listens for live draft edits sent by the admin editor.

import { useEffect, useState } from 'react'

export const PREVIEW_UPDATE_EVENT = 'sams:preview-update'
export const PREVIEW_READY_EVENT = 'sams:preview-ready'

export type PreviewUpdateMessage<T> = {
  type: typeof PREVIEW_UPDATE_EVENT
  channel: string
  data: T
}

/** True when a `message` event is a same-origin draft update for `channel`. */
export function isPreviewUpdate<T>(
  event: MessageEvent,
  channel: string,
  origin: string,
): event is MessageEvent<PreviewUpdateMessage<T>> {
  if (event.origin !== origin) return false
  const msg = event.data as Partial<PreviewUpdateMessage<T>> | null
  return msg?.type === PREVIEW_UPDATE_EVENT && msg.channel === channel && msg.data !== undefined
}

/**
 * Receiver hook inside `/_preview/*` pages: shows the server-rendered draft until the admin
 * `PreviewBridgeFrame` posts live form state (FR-PB-13). Same-origin messages only.
 */
export function usePreviewBridge<T>(channel: string, initialData: T): T {
  const [data, setData] = useState<T>(initialData)

  useEffect(() => {
    const origin = window.location.origin
    const onMessage = (event: MessageEvent) => {
      if (isPreviewUpdate<T>(event, channel, origin)) setData(event.data.data)
    }
    window.addEventListener('message', onMessage)
    if (window.parent !== window) {
      window.parent.postMessage({ type: PREVIEW_READY_EVENT, channel }, origin)
    }
    return () => window.removeEventListener('message', onMessage)
  }, [channel])

  return data
}
