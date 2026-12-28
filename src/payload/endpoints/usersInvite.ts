import { randomBytes } from 'node:crypto'
import { APIError, type Endpoint, type PayloadRequest } from 'payload'

import { requirePermission } from '@/lib/access/require'
import { validatePermissionKeys } from '@/lib/access/permissions'

import { writeAudit } from '../hooks/audit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function readJsonBody(req: PayloadRequest): Promise<Record<string, unknown>> {
  try {
    const parsed = await req.json?.()
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

export async function inviteUserHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('users.manage', req)
  const body = await readJsonBody(req)

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const roleId = typeof body.roleId === 'string' ? body.roleId.trim() : ''
  const extraPermissions = Array.isArray(body.extraPermissions)
    ? body.extraPermissions.filter((k): k is string => typeof k === 'string')
    : []

  if (!email || !EMAIL_RE.test(email)) {
    throw new APIError('Enter a valid work email address.', 400)
  }
  if (!roleId) {
    throw new APIError('Choose a role for the invited person.', 400)
  }
  const keyCheck = validatePermissionKeys(extraPermissions)
  if (keyCheck !== true) {
    throw new APIError(keyCheck, 400)
  }

  const existing = await req.payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (existing.docs.length > 0) {
    throw new APIError('A person with this email address already exists.', 409)
  }

  const unusablePassword = randomBytes(32).toString('base64url')
  const created = await req.payload.create({
    collection: 'users',
    data: {
      email,
      name: name || email.split('@')[0],
      password: unusablePassword,
      role: roleId,
      accountStatus: 'invited',
      extraPermissions,
    },
    overrideAccess: true,
    req,
  })

  // Mail goes through the configured email adapter (logs to console in dev until Stage D1).
  await req.payload.forgotPassword({
    collection: 'users',
    data: { email },
    disableEmail: false,
    req,
  })

  return Response.json(
    {
      doc: created,
      message: `Invitation prepared for ${email}. Password setup link logged via email adapter.`,
    },
    { status: 201 },
  )
}

export async function resendInviteHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('users.manage', req)
  const body = await readJsonBody(req)
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) throw new APIError('Missing invited user id.', 400)

  const target = await req.payload
    .findByID({ collection: 'users', id, depth: 0, overrideAccess: true, req })
    .catch(() => null)
  if (!target) throw new APIError('User not found.', 404)
  if (target.accountStatus !== 'invited') {
    throw new APIError('Only pending invitations can be resent.', 400)
  }

  await req.payload.forgotPassword({
    collection: 'users',
    data: { email: target.email },
    disableEmail: false,
    req,
  })

  await writeAudit(req, {
    action: 'user.update',
    entityType: 'users',
    entityId: String(target.id),
    entityLabel: target.email,
    detail: 'resent invitation',
  })

  return Response.json({ ok: true, email: target.email })
}

export async function cancelInviteHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('users.manage', req)
  const body = await readJsonBody(req)
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) throw new APIError('Missing invited user id.', 400)

  const target = await req.payload
    .findByID({ collection: 'users', id, depth: 0, overrideAccess: true, req })
    .catch(() => null)
  if (!target) throw new APIError('User not found.', 404)
  if (target.accountStatus !== 'invited') {
    throw new APIError('Only pending invitations can be cancelled.', 400)
  }

  await req.payload.delete({
    collection: 'users',
    id: target.id,
    overrideAccess: true,
    req,
  })

  return Response.json({ ok: true, id: String(target.id) })
}

export async function revokeAccessHandler(req: PayloadRequest): Promise<Response> {
  await requirePermission('users.manage', req)
  const body = await readJsonBody(req)
  const id = typeof body.id === 'string' ? body.id.trim() : ''
  if (!id) throw new APIError('Missing user id.', 400)

  const updated = await req.payload.update({
    collection: 'users',
    id,
    data: {
      accountStatus: 'suspended',
    },
    overrideAccess: false,
    req,
  })

  return Response.json({ ok: true, doc: updated })
}

export const usersInviteEndpoints: Endpoint[] = [
  { path: '/invite', method: 'post', handler: inviteUserHandler },
  { path: '/invite/resend', method: 'post', handler: resendInviteHandler },
  { path: '/invite/cancel', method: 'post', handler: cancelInviteHandler },
  { path: '/revoke', method: 'post', handler: revokeAccessHandler },
]
