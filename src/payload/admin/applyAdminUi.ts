import type { CollectionConfig, GlobalConfig } from 'payload'

import { screenTip, TIPS } from '@/lib/admin/tips'

/**
 * Spec 16 wiring, applied once in payload.config.ts so no collection is missed (tested):
 * - screen tip (`admin.components.Description`) for every slug in TIPS;
 * - confirm-before-publish button on every collection/global with drafts;
 * - list defaults (columns, sort, search fields) where the collection does not set its own.
 * Only `admin`/list options: no schema change, no migration.
 */

export const CONFIRM_PUBLISH_COMPONENT =
  '/payload/admin/ConfirmPublishButton/ConfirmPublishButton#ConfirmPublishButton'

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
  return {
    ...c,
    defaultSort: c.defaultSort ?? list.defaultSort,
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
  return {
    ...g,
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
