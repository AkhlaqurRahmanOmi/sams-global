import type { CollectionConfig } from 'payload'

import { hasPermission, never } from '../access/guards'

/**
 * Immutable history of published brochure PDF versions (spec 19, FR-BR-5, Task B6).
 * Retained when a brochure's PDF is replaced; requests keep pointing to the version they received.
 */
export const BrochureVersions: CollectionConfig = {
  slug: 'brochure-versions',
  access: {
    read: hasPermission('brochures.edit'),
    create: never,
    update: never,
    delete: never,
  },
  admin: {
    hidden: true,
    defaultColumns: ['brochure', 'version', 'pageCount', 'sizeBytes', 'publishedAt'],
  },
  defaultSort: '-version',
  fields: [
    {
      name: 'brochure',
      type: 'relationship',
      relationTo: 'brochures',
      required: true,
      index: true,
    },
    {
      name: 'version',
      type: 'number',
      required: true,
    },
    {
      name: 'file',
      type: 'relationship',
      relationTo: 'brochure-files',
      required: true,
    },
    {
      name: 'pageCount',
      type: 'number',
    },
    {
      name: 'sizeBytes',
      type: 'number',
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
    },
    {
      name: 'publishedBy',
      type: 'relationship',
      relationTo: 'users',
    },
  ],
}
