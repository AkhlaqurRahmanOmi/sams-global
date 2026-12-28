import type { CollectionConfig } from 'payload'

import { areaAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

import { hrefField } from '../fields/href'
import {
  revalidateOrganisationsAfterChange,
  revalidateOrganisationsAfterDelete,
} from '../hooks/revalidateTag'

export const Organisations: CollectionConfig = {
  slug: 'organisations',
  labels: { singular: 'Partner', plural: 'Our partners' },
  access: areaAccess('pages'),
  admin: {
    hidden: hiddenUnless('pages.edit'),
    defaultColumns: ['name', 'kind', 'logoRightsConfirmed', '_status'],
    group: 'Pages',
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'kind',
      type: 'select',
      options: [
        { label: 'University', value: 'university' },
        { label: 'Agency', value: 'agency' },
        { label: 'Sector body', value: 'sector-body' },
      ],
      required: true,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'logoRightsConfirmed',
      label: 'Logo rights confirmed',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Show logo publicly only after written logo rights are confirmed.',
      },
    },
    hrefField({
      name: 'website',
      label: 'Website',
    }),
    {
      name: 'description',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'inLogoStrip',
          label: 'In the logo strip',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Shown in "Trusted by institutions" on the homepage and For institutions.',
          },
        },
        {
          name: 'stripOrder',
          label: 'Strip order',
          type: 'number',
          admin: { condition: (data) => Boolean(data?.inLogoStrip) },
        },
        {
          name: 'partnerOrder',
          label: 'About partner order',
          type: 'number',
          defaultValue: 0,
          admin: {
            description: 'Display order in the Our partners section on About.',
          },
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [publishGuardHook(() => 'pages')],
    afterChange: [revalidateOrganisationsAfterChange, auditContentAfterChange],
    afterDelete: [revalidateOrganisationsAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
