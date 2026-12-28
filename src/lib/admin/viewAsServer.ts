import { cookies } from 'next/headers'
import type { Payload } from 'payload'

import { type AccessUser, hasFullAccess } from '@/lib/access/can'
import {
  parseViewAsCookie,
  resolveViewAsUser,
  VIEW_AS_COOKIE,
  type ViewAsRole,
} from '@/lib/admin/viewAs'

export type ViewAsContext<T extends AccessUser = AccessUser> = {
  realUser: T | null
  effectiveUser: T | null
  viewingAsRole: ViewAsRole | null
  roles: ViewAsRole[]
  isAdmin: boolean
}

export async function getViewAsContext<T extends AccessUser>(
  payload: Payload,
  user: T | null | undefined,
  headerSource?: Headers | null,
): Promise<ViewAsContext<T>> {
  const realUser = user ?? null
  const isAdmin = hasFullAccess(realUser)
  if (!realUser || !isAdmin) {
    return {
      realUser,
      effectiveUser: realUser,
      viewingAsRole: null,
      roles: [],
      isAdmin: false,
    }
  }

  let cookieRoleId = parseViewAsCookie(headerSource?.get?.('cookie'))
  if (!cookieRoleId) {
    try {
      const store = await cookies()
      cookieRoleId = store.get(VIEW_AS_COOKIE)?.value ?? null
    } catch {
      cookieRoleId = null
    }
  }

  const res = await payload
    .find({
      collection: 'roles',
      sort: 'name',
      pagination: false,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)

  const roles: ViewAsRole[] = (res?.docs ?? []).map((doc) => {
    const r = doc as unknown as Record<string, unknown>
    return {
      id: String(r.id),
      name: typeof r.name === 'string' ? r.name : '',
      description: typeof r.description === 'string' ? r.description : null,
      fullAccess: Boolean(r.fullAccess),
      permissions: Array.isArray(r.permissions) ? (r.permissions as string[]) : [],
    }
  })

  const { effectiveUser, viewingAsRole } = resolveViewAsUser(realUser, roles, cookieRoleId)
  return {
    realUser,
    effectiveUser,
    viewingAsRole,
    roles,
    isAdmin: true,
  }
}
