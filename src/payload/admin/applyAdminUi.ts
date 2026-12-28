import {
  APIError,
  type CollectionBeforeOperationHook,
  type CollectionConfig,
  type GlobalBeforeOperationHook,
  type GlobalConfig,
} from 'payload'

import { screenTip, TIPS } from '@/lib/admin/tips'
import { parseViewAsCookie, shouldBlockViewAsWrite } from '@/lib/admin/viewAs'

import { loadAccessUser } from '../access/guards'

/**
 * Spec 16 + Spec 19 wiring, applied once in payload.config.ts so no collection/global is missed:
 * - screen tip (`admin.components.Description`) for every slug in TIPS;
 * - confirm-before-publish button on every collection/global with drafts;
 * - list defaults (columns, sort, search fields) where the collection does not set its own;
 * - read-only "View as" write guard (`beforeOperation`) returning 403 when an admin previews a role.
 */

export const CONFIRM_PUBLISH_COMPONENT =
  '/payload/admin/ConfirmPublishButton/ConfirmPublishButton#ConfirmPublishButton'

export const VIEW_AS_WRITE_ERROR =
  'Read-only preview: stop “Viewing as” before saving or deleting changes.'

const collectionViewAsGuard: CollectionBeforeOperationHook = async ({ operation, req }) => {
  if (!req.user) return
  const cookieRoleId = parseViewAsCookie(req.headers?.get?.('cookie'))
  if (!cookieRoleId) return
  const realUser = await loadAccessUser(req)
  if (
    shouldBlockViewAsWrite({
      operation,
      realUser,
      cookieRoleId,
      skipGuard: Boolean(req.context?.skipViewAsGuard),
    })
  ) {
    throw new APIError(VIEW_AS_WRITE_ERROR, 403)
  }
}

const globalViewAsGuard: GlobalBeforeOperationHook = async ({ operation, req }) => {
  if (!req.user) return
  const cookieRoleId = parseViewAsCookie(req.headers?.get?.('cookie'))
  if (!cookieRoleId) return
  const realUser = await loadAccessUser(req)
  if (
    shouldBlockViewAsWrite({
      operation,
      realUser,
      cookieRoleId,
      skipGuard: Boolean(req.context?.skipViewAsGuard),
    })
  ) {
    throw new APIError(VIEW_AS_WRITE_ERROR, 403)
  }
}

type ListSettings = {
  defaultColumns?: string[]
  defaultSort?: string
  listSearchableFields?: string[]
}

/** Plan table "List screens". Applied only where the collection leaves the option unset. */
export const LIST_SETTINGS: Record<string, ListSettings> = {
  'site-pages': { defaultSort: 'name', listSearchableFields: ['name', 'route'] },
  products: { listSearchableFields: ['name'] },
  organisations: { defaultSort: 'name', listSearchableFields: ['name'] },
  testimonials: { listSearchableFields: ['quote', 'organisation'] },
  events: { listSearchableFields: ['title'] },
  brochures: { listSearchableFields: ['title'] },
  'brochure-files': {
    defaultColumns: ['filename', 'filesize', 'updatedAt'],
    defaultSort: '-updatedAt',
    listSearchableFields: ['filename'],
  },
  'preview-cards': { listSearchableFields: ['name', 'title'] },
  statistics: { listSearchableFields: ['title'] },
  'placement-slots': { listSearchableFields: ['label'] },
  submissions: { listSearchableFields: ['name', 'email', 'organisation'] },
  registrations: { listSearchableFields: ['name', 'email', 'organisation'] },
  'brochure-requests': { listSearchableFields: ['name', 'email', 'organisation'] },
  media: {
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    defaultSort: '-updatedAt',
    listSearchableFields: ['filename', 'alt'],
  },
  users: { defaultSort: 'name', listSearchableFields: ['name', 'email'] },
  roles: { defaultSort: 'name' },
  'audit-log': { listSearchableFields: ['entityLabel', 'userEmail'] },
}

function hasDrafts(versions: CollectionConfig['versions'] | GlobalConfig['versions']): boolean {
  return Boolean(versions && typeof versions === 'object' && versions.drafts)
}

export function applyAdminUiToCollection(c: CollectionConfig): CollectionConfig {
  const list = LIST_SETTINGS[c.slug] ?? {}
  const admin = c.admin ?? {}
  const components = admin.components ?? {}
  const hooks = c.hooks ?? {}
  return {
    ...c,
    defaultSort: c.defaultSort ?? list.defaultSort,
    hooks: {
      ...hooks,
      beforeOperation: [collectionViewAsGuard, ...(hooks.beforeOperation ?? [])],
    },
    admin: {
      ...admin,
      defaultColumns: admin.defaultColumns ?? list.defaultColumns,
      listSearchableFields: admin.listSearchableFields ?? list.listSearchableFields,
      components: {
        ...components,
        ...(TIPS[c.slug] && !components.Description ? { Description: screenTip(c.slug) } : {}),
        ...(hasDrafts(c.versions)
          ? {
              edit: {
                ...components.edit,
                PublishButton: components.edit?.PublishButton ?? CONFIRM_PUBLISH_COMPONENT,
              },
            }
          : {}),
      },
    },
  }
}

export function applyAdminUiToGlobal(g: GlobalConfig): GlobalConfig {
  const admin = g.admin ?? {}
  const components = admin.components ?? {}
  const hooks = g.hooks ?? {}
  return {
    ...g,
    hooks: {
      ...hooks,
      beforeOperation: [globalViewAsGuard, ...(hooks.beforeOperation ?? [])],
    },
    admin: {
      ...admin,
      components: {
        ...components,
        elements: {
          ...components.elements,
          ...(TIPS[g.slug] && !components.elements?.Description
            ? { Description: screenTip(g.slug) }
            : {}),
          ...(hasDrafts(g.versions)
            ? { PublishButton: components.elements?.PublishButton ?? CONFIRM_PUBLISH_COMPONENT }
            : {}),
        },
      },
    },
  }
}
