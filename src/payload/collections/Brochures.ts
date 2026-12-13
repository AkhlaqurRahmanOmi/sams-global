import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { areaAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

import { validateNoBracketHint } from '../fields/noBracketHint'
import { seoSidebarField } from '../fields/seo'
import {
  revalidateBrochuresAfterChange,
  revalidateBrochuresAfterDelete,
} from '../hooks/revalidateTag'
import { createPublishedSlugLockHook } from '../hooks/slugLock'

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validateSlug(value: unknown): true | string {
  if (typeof value !== 'string' || !value.trim()) {
    return 'Slug is required.'
  }
  if (!SLUG_RE.test(value.trim().toLowerCase())) {
    return 'Slug must be lowercase letters, numbers, and hyphens.'
  }
  return true
}

const clearOtherFeaturedBrochures: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (!doc?.featured || req.context?.clearingFeatured) {
    return doc
  }

  const others = await req.payload.find({
    collection: 'brochures',
    depth: 0,
    draft: true,
    limit: 50,
    overrideAccess: true,
    req,
    where: {
      and: [{ featured: { equals: true } }, { id: { not_equals: doc.id } }],
    },
  })

  for (const other of others.docs) {
    await req.payload.update({
      collection: 'brochures',
      id: other.id,
      data: {
        featured: false,
      },
      context: {
        ...req.context,
        clearingFeatured: true,
        disableRevalidate: true,
      },
      overrideAccess: true,
      req,
    })
  }

  return doc
}

export const Brochures: CollectionConfig = {
  slug: 'brochures',
  access: areaAccess('brochures'),
  admin: {
    hidden: hiddenUnless('brochures.edit'),
    defaultColumns: ['title', 'product', 'featured', '_status'],
    group: 'Brochures',
    useAsTitle: 'title',
  },
  defaultSort: 'sortOrder',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
    },
    {
      name: 'slug',
      type: 'text',
      index: true,
      required: true,
      unique: true,
      admin: {
        description: 'Permanent URL slug. Locked once first published.',
      },
      validate: validateSlug,
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      admin: {
        description: 'Optional. Leave empty for the SAMS Global company brochure.',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Highlights this brochure at the top of /brochures/ (one at a time).',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
      validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
    },
    {
      name: 'contents',
      label: 'What’s inside',
      type: 'array',
      maxRows: 8,
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          validate: (value: unknown) => validateNoBracketHint(value, { required: true }),
        },
      ],
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'file',
      label: 'PDF file',
      type: 'upload',
      relationTo: 'brochure-files',
    },
    {
      name: 'pageCount',
      label: 'Page count',
      type: 'number',
      min: 1,
    },
    {
      name: 'edition',
      type: 'text',
      admin: {
        description: 'e.g. "2025 edition" or "Version 2.0"',
      },
      validate: (value: unknown) => validateNoBracketHint(value),
    },
    {
      name: 'version',
      type: 'number',
      defaultValue: 1,
      required: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'sortOrder',
      label: 'Sort order',
      type: 'number',
      defaultValue: 0,
      required: true,
    },
    seoSidebarField,
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data && typeof data.slug === 'string') {
          data.slug = data.slug.trim().toLowerCase()
        }
        return data
      },
    ],
    beforeChange: [
      publishGuardHook(() => 'brochures'),
      createPublishedSlugLockHook('brochures', 'a brochure'),
    ],
    afterChange: [
      clearOtherFeaturedBrochures,
      revalidateBrochuresAfterChange,
      auditContentAfterChange,
    ],
    afterDelete: [revalidateBrochuresAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
