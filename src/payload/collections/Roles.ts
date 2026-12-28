import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionAfterDeleteHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type CollectionConfig,
} from 'payload'

import { validatePermissionKeys } from '@/lib/access/permissions'

import { hasPermission, hiddenUnless } from '../access/guards'
import { writeAudit } from '../hooks/audit'

/** Seeded by the access migration. Its full access cannot be removed and it cannot be deleted. */
export const ADMINISTRATOR_ROLE = 'Administrator'

const protectAdministrator: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  operation,
  req,
}) => {
  if (operation !== 'update' || !originalDoc) return data
  if (originalDoc.name === ADMINISTRATOR_ROLE) {
    if (data?.name !== undefined && data.name !== ADMINISTRATOR_ROLE) {
      throw new APIError('The Administrator role cannot be renamed.', 400)
    }
    if (data?.fullAccess === false) {
      throw new APIError('The Administrator role always has full access.', 400)
    }
  }
  // Turning off full access on another role must leave at least one active full-access user.
  if (originalDoc.fullAccess && data?.fullAccess === false) {
    const others = await req.payload.count({
      collection: 'users',
      where: {
        and: [
          { accountStatus: { equals: 'active' } },
          { 'role.fullAccess': { equals: true } },
          { role: { not_equals: originalDoc.id } },
        ],
      },
      overrideAccess: true,
      req,
    })
    if (others.totalDocs === 0) {
      throw new APIError('At least one active person must keep full access.', 400)
    }
  }
  return data
}

const refuseDeleteInUse: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const role = await req.payload.findByID({
    collection: 'roles',
    id,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (role?.name === ADMINISTRATOR_ROLE) {
    throw new APIError('The Administrator role cannot be deleted.', 400)
  }
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { role: { equals: id } },
    overrideAccess: true,
    req,
  })
  if (totalDocs > 0) {
    throw new APIError(
      `This role is given to ${totalDocs} ${totalDocs === 1 ? 'person' : 'people'}. Move them to another role first.`,
      400,
    )
  }
}

function permissionDiff(prev: readonly string[] = [], next: readonly string[] = []): string {
  const added = next.filter((k) => !prev.includes(k))
  const removed = prev.filter((k) => !next.includes(k))
  return [
    added.length ? `+${added.join(', +')}` : '',
    removed.length ? `-${removed.join(', -')}` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

const auditRoleChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (!req.user) return doc
  const detail =
    operation === 'create'
      ? doc.fullAccess
        ? 'full access'
        : (doc.permissions ?? []).join(', ')
      : [
          previousDoc?.name !== doc.name ? `renamed from ${previousDoc?.name}` : '',
          Boolean(previousDoc?.fullAccess) !== Boolean(doc.fullAccess)
            ? `full access ${doc.fullAccess ? 'on' : 'off'}`
            : '',
          permissionDiff(previousDoc?.permissions ?? [], doc.permissions ?? []),
        ]
          .filter(Boolean)
          .join('; ')
  await writeAudit(req, {
    action: operation === 'create' ? 'role.create' : 'role.update',
    entityType: 'roles',
    entityId: doc.id,
    entityLabel: doc.name,
    detail: detail || null,
  })
  return doc
}

const auditRoleDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (!req.user) return doc
  await writeAudit(req, {
    action: 'role.delete',
    entityType: 'roles',
    entityId: doc.id,
    entityLabel: doc.name,
  })
  return doc
}

export const Roles: CollectionConfig = {
  slug: 'roles',
  access: {
    read: hasPermission('users.manage'),
    create: hasPermission('users.manage'),
    update: hasPermission('users.manage'),
    delete: hasPermission('users.manage'),
  },
  admin: {
    defaultColumns: ['name', 'description', 'fullAccess'],
    group: 'Administration',
    hidden: hiddenUnless('users.manage'),
    useAsTitle: 'name',
  },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true },
    { name: 'description', type: 'text' },
    {
      name: 'fullAccess',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'Everything, including users, site settings, contact data and the audit log. Permissions below are ignored.',
      },
    },
    {
      name: 'permissions',
      type: 'text',
      hasMany: true,
      validate: validatePermissionKeys,
      admin: {
        condition: (data) => !data?.fullAccess,
        components: { Field: '/payload/views/PermissionMatrix/PermissionMatrix#PermissionMatrix' },
      },
    },
  ],
  hooks: {
    beforeChange: [protectAdministrator],
    beforeDelete: [refuseDeleteInUse],
    afterChange: [auditRoleChange],
    afterDelete: [auditRoleDelete],
  },
  timestamps: true,
}
