import type { CollectionConfig } from 'payload'

import { anyAreaEdit, hasPermission, hiddenUnlessAnyAreaEdit } from '../access/guards'
import { auditContentAfterDelete } from '../hooks/audit'
import { revalidateMediaAfterChange, revalidateMediaAfterDelete } from '../hooks/revalidateMedia'

import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Local disk storage for dev. Cloudflare R2 with presigned uploads replaces this in the Media spec.
export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    create: anyAreaEdit,
    delete: hasPermission('media.delete'),
    read: () => true,
    update: anyAreaEdit,
  },
  admin: {
    group: 'Media',
    hidden: hiddenUnlessAnyAreaEdit,
  },
  hooks: {
    afterChange: [revalidateMediaAfterChange],
    afterDelete: [revalidateMediaAfterDelete, auditContentAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    staticDir: path.resolve(dirname, '../../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 300 },
      { name: 'medium', width: 900 },
      { name: 'large', width: 1440 },
      { name: 'og', width: 1200, height: 630, crop: 'center' },
    ],
  },
}
