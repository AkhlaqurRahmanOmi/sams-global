import {
  APIError,
  type Access,
  type CollectionAfterChangeHook,
  type CollectionAfterDeleteHook,
  type CollectionAfterLoginHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type CollectionBeforeLoginHook,
  type CollectionConfig,
  type PayloadRequest,
} from 'payload'

import { can } from '@/lib/access/can'
import { validatePermissionKeys } from '@/lib/access/permissions'

import { activeAccount, fieldAccess, hiddenUnless, loadAccessUser } from '../access/guards'
import { usersInviteEndpoints } from '../endpoints/usersInvite'
import { writeAudit } from '../hooks/audit'

export const SUSPENDED_MESSAGE = 'This account is suspended.'
export const DEFAULT_ROLE = 'Content editor'

type RoleRef =
  string | { id: string; name?: string; fullAccess?: boolean | null } | null | undefined

function roleId(role: RoleRef): string | null {
  if (!role) return null
  return typeof role === 'object' ? role.id : role
}

function sameList(
  a: readonly unknown[] | null | undefined,
  b: readonly unknown[] | null | undefined,
): boolean {
  const x = [...(a ?? [])].map(String).sort()
  const y = [...(b ?? [])].map(String).sort()
  return x.length === y.length && x.every((v, i) => v === y[i])
}

async function roleById(req: PayloadRequest, id: string | null) {
  if (!id) return null
  return req.payload
    .findByID({ collection: 'roles', id, depth: 0, overrideAccess: true, req })
    .catch(() => null)
}

async function otherActiveFullAccessUsers(req: PayloadRequest, userId: string): Promise<number> {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: {
      and: [
        { id: { not_equals: userId } },
        { accountStatus: { equals: 'active' } },
        { 'role.fullAccess': { equals: true } },
      ],
    },
    overrideAccess: true,
    req,
  })
  return totalDocs
}

const LAST_ADMIN_MESSAGE =
  'This is the only active administrator account, so its role and access can’t be removed here.'

/** Self rule, last-admin rule, and session revocation on suspend (FR-AC-6). */
const protectAccess: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  if (operation !== 'update' || !originalDoc) return data

  const nextRoleId = data.role !== undefined ? roleId(data.role) : roleId(originalDoc.role)
  const nextStatus = data.accountStatus ?? originalDoc.accountStatus
  const roleChanged = nextRoleId !== roleId(originalDoc.role)
  const statusChanged = nextStatus !== originalDoc.accountStatus
  const extrasChanged =
    data.extraPermissions !== undefined &&
    !sameList(data.extraPermissions, originalDoc.extraPermissions)

  if (
    req.user &&
    req.user.id === originalDoc.id &&
    (roleChanged || statusChanged || extrasChanged)
  ) {
    throw new APIError('You cannot change your own role, extra permissions or status.', 403)
  }

  if (roleChanged || statusChanged) {
    const currentRole = await roleById(req, roleId(originalDoc.role))
    const wasFullAdmin = originalDoc.accountStatus === 'active' && Boolean(currentRole?.fullAccess)
    if (wasFullAdmin) {
      const nextRole = roleChanged ? await roleById(req, nextRoleId) : currentRole
      const staysFullAdmin = nextStatus === 'active' && Boolean(nextRole?.fullAccess)
      if (!staysFullAdmin && (await otherActiveFullAccessUsers(req, originalDoc.id)) === 0) {
        throw new APIError(LAST_ADMIN_MESSAGE, 400)
      }
    }
  }

  // Suspending ends every open session at once.
  if (statusChanged && nextStatus !== 'active') {
    return { ...data, sessions: [] }
  }
  return data
}

export const SELF_DELETE_MESSAGE =
  'You can’t delete your own account. Another administrator can suspend or remove it.'

/** Nobody deletes their own account, on any path (REST, Local API with a user, overrideAccess). */
const protectSelfDelete: CollectionBeforeDeleteHook = ({ id, req }) => {
  if (req.user && String(req.user.id) === String(id)) {
    throw new APIError(SELF_DELETE_MESSAGE, 403)
  }
}

const protectLastAdminDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const user = await req.payload.findByID({
    collection: 'users',
    id,
    depth: 1,
    overrideAccess: true,
    req,
  })
  const role = user?.role as RoleRef
  if (user?.accountStatus === 'active' && typeof role === 'object' && role?.fullAccess) {
    if ((await otherActiveFullAccessUsers(req, String(id))) === 0) {
      throw new APIError(LAST_ADMIN_MESSAGE, 400)
    }
  }
}

const refuseSuspendedLogin: CollectionBeforeLoginHook = ({ user }) => {
  if (user?.accountStatus !== 'active' && user?.accountStatus !== 'invited') {
    throw new APIError(SUSPENDED_MESSAGE, 403)
  }
  return user
}

const activateInvitedOnLogin: CollectionAfterLoginHook = async ({ req, user }) => {
  if (user?.accountStatus !== 'invited') {
    return user
  }

  await req.payload.update({
    collection: 'users',
    id: user.id,
    data: { accountStatus: 'active' },
    context: { ...req.context, activatingInvite: true },
    overrideAccess: true,
    req,
  })

  await req.payload
    .create({
      collection: 'audit-log',
      data: {
        user: user.id,
        userEmail: user.email,
        action: 'user.update',
        entityType: 'users',
        entityId: String(user.id),
        entityLabel: user.email,
        detail: 'accepted invitation (invited → active)',
      },
      overrideAccess: true,
      req,
    })
    .catch(() => null)

  user.accountStatus = 'active'
  return user
}

const defaultRole = async ({ req }: { req: PayloadRequest }) => {
  const { docs } = await req.payload.find({
    collection: 'roles',
    where: { name: { equals: DEFAULT_ROLE } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  return docs[0]?.id
}

async function roleName(req: PayloadRequest, role: RoleRef): Promise<string> {
  if (role && typeof role === 'object' && role.name) return role.name
  return (await roleById(req, roleId(role)))?.name ?? 'none'
}

const auditUserChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (!req.user) return doc
  if (operation === 'create') {
    await writeAudit(req, {
      action: 'user.create',
      entityType: 'users',
      entityId: doc.id,
      entityLabel: doc.email,
      detail: `role ${await roleName(req, doc.role)}`,
    })
    return doc
  }
  const changes: string[] = []
  if (roleId(previousDoc?.role) !== roleId(doc.role)) {
    changes.push(
      `role ${await roleName(req, previousDoc?.role)} → ${await roleName(req, doc.role)}`,
    )
  }
  if (previousDoc?.accountStatus !== doc.accountStatus) {
    changes.push(`status ${previousDoc?.accountStatus} → ${doc.accountStatus}`)
  }
  if (!sameList(previousDoc?.extraPermissions, doc.extraPermissions)) {
    const prev: string[] = previousDoc?.extraPermissions ?? []
    const next: string[] = doc.extraPermissions ?? []
    const added = next.filter((k) => !prev.includes(k)).map((k) => `+${k}`)
    const removed = prev.filter((k) => !next.includes(k)).map((k) => `-${k}`)
    changes.push(`extras ${[...added, ...removed].join(' ')}`)
  }
  if (previousDoc?.email !== doc.email) changes.push(`email ${previousDoc?.email} → ${doc.email}`)
  if (changes.length) {
    await writeAudit(req, {
      action: 'user.update',
      entityType: 'users',
      entityId: doc.id,
      entityLabel: doc.email,
      detail: changes.join('; '),
    })
  }
  return doc
}

const auditUserDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (!req.user) return doc
  await writeAudit(req, {
    action: 'user.delete',
    entityType: 'users',
    entityId: doc.id,
    entityLabel: doc.email,
  })
  return doc
}

/** Managers see everyone; everyone else sees and edits only their own account (name, password). */
const manageOrSelf: Access = async ({ req }) => {
  const user = await loadAccessUser(req)
  if (!user || user.accountStatus !== 'active') return false
  if (can(user, 'users.manage')) return true
  return { id: { equals: user.id } }
}

const manageUsers: Access = async ({ req }) => can(await loadAccessUser(req), 'users.manage')

/** Managers may delete other accounts, never their own (also hides Delete on /admin/account). */
const manageOthers: Access = async ({ req }) => {
  const user = await loadAccessUser(req)
  if (!user || !can(user, 'users.manage')) return false
  return { id: { not_equals: user.id } }
}

const managersOnly = fieldAccess('users.manage')

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: activeAccount,
    create: manageUsers,
    delete: manageOthers,
    read: manageOrSelf,
    unlock: manageUsers,
    update: manageOrSelf,
  },
  admin: {
    defaultColumns: ['name', 'email', 'role', 'accountStatus', 'accessSummary'],
    group: 'Administration',
    hidden: hiddenUnless('users.manage'),
    useAsTitle: 'name',
    components: {
      views: {
        list: {
          Component: '/payload/admin/views/UsersAccessView#UsersAccessView',
        },
        edit: {
          root: {
            Component: '/payload/admin/views/UsersAccessView#UsersAccessView',
          },
        },
      },
    },
  },
  endpoints: usersInviteEndpoints,
  auth: {
    // `role` is populated on `req.user` for every request, so the guards read the stored role each time.
    depth: 1,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'role',
      type: 'relationship',
      relationTo: 'roles',
      required: true,
      defaultValue: defaultRole,
      access: { create: managersOnly, update: managersOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'accountStatus',
      type: 'select',
      defaultValue: 'active',
      required: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Invited', value: 'invited' },
        { label: 'Suspended', value: 'suspended' },
      ],
      access: { create: managersOnly, update: managersOnly },
      admin: {
        position: 'sidebar',
        description: 'A suspended person cannot sign in, and any open session ends.',
      },
    },
    {
      name: 'extraPermissions',
      type: 'text',
      hasMany: true,
      validate: validatePermissionKeys,
      access: { create: managersOnly, update: managersOnly },
      admin: {
        description: 'Added to the role for this person only.',
        components: { Field: '/payload/views/PermissionMatrix/PermissionMatrix#PermissionMatrix' },
      },
    },
    {
      name: 'accessSummary',
      type: 'ui',
      label: 'Access',
      admin: {
        components: {
          Cell: '/payload/views/AccessSummary/AccessSummary#AccessSummaryCell',
          Field: '/payload/views/AccessSummary/AccessSummary#AccessSummaryField',
        },
      },
    },
  ],
  hooks: {
    beforeChange: [protectAccess],
    beforeDelete: [protectSelfDelete, protectLastAdminDelete],
    beforeLogin: [refuseSuspendedLogin],
    afterLogin: [activateInvitedOnLogin],
    afterChange: [auditUserChange],
    afterDelete: [auditUserDelete],
  },
  timestamps: true,
}
