'use client'
// Client: posts to /api/admin/view-as to stop the read-only "View as" preview and refreshes RSCs.

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '../atoms/Button'

export type ViewAsBannerProps = {
  roleName: string
}

export function ViewAsBanner({ roleName }: ViewAsBannerProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const stop = async () => {
    setBusy(true)
    try {
      await fetch('/api/admin/view-as', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleId: null }),
      })
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="c-adm-banner c-adm-banner--viewas" role="status">
      <p className="c-adm-banner__text">
        Viewing as <strong>{roleName}</strong>: read only.
      </p>
      <Button size="sm" variant="secondary" onClick={stop} disabled={busy}>
        {busy ? 'Stopping…' : 'Stop'}
      </Button>
    </div>
  )
}
