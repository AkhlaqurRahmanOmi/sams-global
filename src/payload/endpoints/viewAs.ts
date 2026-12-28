import { APIError, type Endpoint } from 'payload'

import { hasFullAccess } from '@/lib/access/can'
import { serializeViewAsCookie } from '@/lib/admin/viewAs'

import { loadAccessUser } from '../access/guards'

/**
 * Sets or clears the read-only `sams_view_as` cookie for administrators (spec 19, Q-AD-1, Task A6).
 * Non-administrators receive 403; never signs in as another person.
 */
export const viewAsEndpoint: Endpoint = {
  path: '/admin/view-as',
  method: 'post',
  handler: async (req) => {
    if (!req.user) {
      throw new APIError('Sign in to continue.', 401)
    }
    const user = await loadAccessUser(req)
    if (!hasFullAccess(user)) {
      throw new APIError('Only administrators can switch role views.', 403)
    }

    let roleId: string | null = null
    try {
      const body = (await req.json?.()) as { roleId?: unknown } | undefined
      if (typeof body?.roleId === 'string' && body.roleId.trim()) {
        roleId = body.roleId.trim()
      }
    } catch {
      roleId = null
    }

    let roleSummary: { id: string; name: string } | null = null
    if (roleId) {
      const role = await req.payload
        .findByID({
          collection: 'roles',
          id: roleId,
          depth: 0,
          overrideAccess: true,
          req,
        })
        .catch(() => null)
      if (!role) {
        throw new APIError('Role not found.', 404)
      }
      roleSummary = { id: String(role.id), name: String((role as { name?: unknown }).name ?? '') }
    }

    const cookie = serializeViewAsCookie(roleId, process.env.NODE_ENV === 'production')
    return Response.json(
      { ok: true, role: roleSummary },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
          'Set-Cookie': cookie,
        },
      },
    )
  },
}
