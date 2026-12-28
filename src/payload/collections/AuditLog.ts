import type { CollectionConfig } from 'payload'

import { hasPermission, hiddenUnless, never } from '../access/guards'
import { AUDIT_ACTIONS } from '../hooks/audit'

/**
 * Audit log (FR-AC-7). Written only by hooks and guarded endpoints with `overrideAccess`;
 * nobody, not even an administrator, can create, edit or delete rows through the API.
 */
export const AuditLog: CollectionConfig = {
  slug: 'audit-log',
  labels: { singular: 'Audit entry', plural: 'Audit log' },
  access: {
    read: hasPermission('audit.view'),
    create: never,
    update: never,
    delete: never,
  },
  admin: {
    defaultColumns: ['createdAt', 'userEmail', 'action', 'entityType', 'entityLabel'],
    group: 'Administration',
    hidden: hiddenUnless('audit.view'),
    useAsTitle: 'action',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: { readOnly: true },
    },
    {
      name: 'userEmail',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Copied at the time, so it survives the user being deleted.',
      },
      required: true,
    },
    {
      name: 'action',
      type: 'select',
      index: true,
      options: AUDIT_ACTIONS.map((value) => ({ label: value, value })),
      required: true,
      admin: { readOnly: true },
    },
    {
      name: 'entityType',
      type: 'text',
      index: true,
      required: true,
      admin: { readOnly: true },
    },
    { name: 'entityId', type: 'text', admin: { readOnly: true } },
    { name: 'entityLabel', type: 'text', admin: { readOnly: true } },
    { name: 'detail', type: 'text', admin: { readOnly: true } },
  ],
  timestamps: true,
}
