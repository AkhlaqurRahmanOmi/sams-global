import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'

import { areaAccess, fieldAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

import {
  revalidateTestimonialsAfterChange,
  revalidateTestimonialsAfterDelete,
} from '../hooks/revalidateTag'

export const TESTIMONIAL_PUBLISH_CHECK_ERROR =
  'Confirm this testimonial (set review state to Approved) before publishing.'

export const enforceApprovedBeforePublish: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const nextStatus = data?._status ?? originalDoc?._status
  const nextReviewState = data?.reviewState ?? originalDoc?.reviewState

  if (nextStatus === 'published' && nextReviewState === 'check') {
    throw new APIError(TESTIMONIAL_PUBLISH_CHECK_ERROR, 400)
  }

  return data
}

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  access: areaAccess('pages'),
  admin: {
    hidden: hiddenUnless('pages.edit'),
    defaultColumns: ['organisation', 'product', 'reviewState', 'archived', '_status'],
    group: 'Pages',
    components: {
      views: {
        list: {
          Component: '/payload/admin/views/TestimonialsView#TestimonialsView',
        },
        edit: {
          root: {
            Component: '/payload/admin/views/TestimonialsView#TestimonialsView',
          },
        },
      },
    },
  },
  defaultSort: 'sortOrder',
  fields: [
    {
      name: 'organisation',
      type: 'relationship',
      relationTo: 'organisations',
      required: true,
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      admin: {
        description: 'Optional. Public tag reads "SAMS Global" when empty.',
      },
    },
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Stored verbatim as typed (no trimming or quote-mark rewriting).',
      },
    },
    {
      name: 'reviewState',
      label: 'Review state',
      type: 'select',
      defaultValue: 'check',
      options: [
        { label: 'Approved', value: 'approved' },
        { label: 'Check', value: 'check' },
      ],
      required: true,
    },
    {
      name: 'reviewNote',
      label: 'Review note',
      type: 'textarea',
      admin: {
        description: 'Internal, never shown',
      },
    },
    {
      name: 'sortOrder',
      label: 'Sort order',
      type: 'number',
      defaultValue: 0,
      required: true,
    },
    {
      name: 'archived',
      type: 'checkbox',
      defaultValue: false,
      // FR-TS-10: archive and restore need Pages publish plus testimonials.archive (Administrator only by default).
      access: {
        create: fieldAccess('pages.publish', 'testimonials.archive'),
        update: fieldAccess('pages.publish', 'testimonials.archive'),
      },
    },
  ],
  hooks: {
    beforeChange: [publishGuardHook(() => 'pages'), enforceApprovedBeforePublish],
    afterChange: [revalidateTestimonialsAfterChange, auditContentAfterChange],
    afterDelete: [revalidateTestimonialsAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
