import { headers } from 'next/headers'
import { notFound } from 'next/navigation'

import type { AccessUser } from '@/lib/access/can'
import { requirePreviewSession } from '@/lib/previews/auth'

/** Guard helper for `/_preview/*` Server Components: returns 404 when signed out or unpermitted. */
export async function requirePreviewOrNotFound(permissionKey: string): Promise<AccessUser> {
  try {
    return await requirePreviewSession(permissionKey, await headers())
  } catch {
    notFound()
  }
}
