import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
  type Field,
} from 'payload'

import { richTextField } from '../fields/richText'

import {
  CARD_TARGET_COLLECTIONS,
  type CardTargetCollection,
  isAllowedRichTextHref,
  isCardTargetLive,
  isHttpsUrl,
  targetTitle,
  unpublishedTargetMessage,
} from '@/lib/previews/destination'

import { areaAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { SITE_PAGE_KEY_OPTIONS, validateCropNumber } from '../fields/hero'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'
import {
  revalidatePreviewCardsAfterChange,
  revalidatePreviewCardsAfterDelete,
} from '../hooks/revalidateTag'

/** Reusable preview cards (spec 15, #28, FR-PB-9, FR-PB-12): photo, text, one button. */

type LinkValue = {
  type?: 'internal' | 'external' | null
  internal?: { relationTo?: string; value?: unknown } | null
  external?: string | null
}

function relationId(value: unknown): string | null {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    return id == null ? null : String(id)
  }
  return null
}

/** FR-PB-12 for links inside the card body: walks the Lexical JSON and refuses any other scheme. */
function findBadRichTextLink(node: unknown): string | null {
  if (!node || typeof node !== 'object') return null
  const n = node as { type?: string; fields?: { linkType?: string; url?: string }; children?: unknown[]; root?: unknown }
  if (n.root) return findBadRichTextLink(n.root)
  if ((n.type === 'link' || n.type === 'autolink') && n.fields?.linkType !== 'internal') {
    if (!isAllowedRichTextHref(n.fields?.url)) return n.fields?.url ?? ''
  }
  for (const child of n.children ?? []) {
    const bad = findBadRichTextLink(child)
    if (bad !== null) return bad
  }
  return null
}

const validateBody: CollectionBeforeValidateHook = ({ data }) => {
  const bad = findBadRichTextLink(data?.body)
  if (bad !== null) {
    throw new APIError(
      `The link "${bad}" in the text isn't allowed. Use an https:// address, mailto:, tel:, a #section or a page path such as /about/.`,
      400,
    )
  }
  return data
}

/** FR-PB-9: a card can be published only when its button goes somewhere live. */
const destinationRule: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const merged = { ...(originalDoc ?? {}), ...(data ?? {}) } as { _status?: string; link?: LinkValue }
  if (data?._status !== 'published') return data
  const link = merged.link ?? {}

  if (link.type === 'external') {
    if (!isHttpsUrl(link.external)) {
      throw new APIError('The button address must start with https://.', 400)
    }
    return data
  }

  const relationTo = link.internal?.relationTo as CardTargetCollection | undefined
  const id = relationId(link.internal?.value)
  if (!relationTo || !id || !CARD_TARGET_COLLECTIONS.includes(relationTo)) {
    throw new APIError('Choose the page the button goes to.', 400)
  }

  const result = await req.payload.find({
    collection: relationTo,
    depth: 0,
    draft: false,
    limit: 1,
    overrideAccess: true,
    req,
    where: { id: { equals: id } },
  })
  const target = result.docs[0] as unknown as Record<string, unknown> | undefined
  const isArticle = relationTo === 'events' && target?.type === 'article'

  if (!target || !isCardTargetLive(target as { _status?: string; archived?: boolean }) || isArticle) {
    // The live row may be a draft while a newer published version exists; read the title from any version.
    const any = target
      ? target
      : ((
          await req.payload.find({
            collection: relationTo,
            depth: 0,
            draft: true,
            limit: 1,
            overrideAccess: true,
            req,
            where: { id: { equals: id } },
          })
        ).docs[0] as unknown as Record<string, unknown> | undefined)
    const title = targetTitle(any)
    if (isArticle) {
      throw new APIError(
        `The button goes to "${title}", an article with no page on this site. Choose an event or another page.`,
        400,
      )
    }
    throw new APIError(unpublishedTargetMessage(title), 400)
  }

  return data
}

const cropField: Field = {
  name: 'crop',
  label: 'Phone crop',
  type: 'group',
  admin: { description: 'Where the photo is centred when it is cropped to 16:9 on phones.' },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'x',
          label: 'Focal X (%)',
          type: 'number',
          min: 0,
          max: 100,
          defaultValue: 50,
          validate: (value: unknown) => validateCropNumber(value, 0, 100, 'Crop X'),
        },
        {
          name: 'y',
          label: 'Focal Y (%)',
          type: 'number',
          min: 0,
          max: 100,
          defaultValue: 50,
          validate: (value: unknown) => validateCropNumber(value, 0, 100, 'Crop Y'),
        },
        {
          name: 'zoom',
          label: 'Zoom',
          type: 'number',
          min: 1,
          max: 1.8,
          defaultValue: 1,
          validate: (value: unknown) => validateCropNumber(value, 1, 1.8, 'Crop zoom'),
        },
      ],
    },
  ],
}

export const PreviewCards: CollectionConfig = {
  slug: 'preview-cards',
  labels: { singular: 'Preview card', plural: 'Preview cards' },
  access: areaAccess('homepage'),
  admin: {
    hidden: hiddenUnless('homepage.edit'),
    group: 'Homepage',
    useAsTitle: 'name',
    defaultColumns: ['name', 'title', 'showOnHome', 'sortOrder', '_status'],
    description:
      'Cards with a photo, text and one button. They appear near the end of the page, above the footer, on the places you choose.',
    components: {
      views: {
        list: {
          Component: '/payload/admin/views/PreviewCardsView#PreviewCardsView',
        },
        edit: {
          root: {
            Component: '/payload/admin/views/PreviewCardsView#PreviewCardsView',
          },
        },
      },
    },
  },
  defaultSort: 'sortOrder',
  fields: [
    {
      name: 'name',
      label: 'Name (admin only)',
      type: 'text',
      required: true,
    },
    { name: 'eyebrow', type: 'text' },
    { name: 'title', type: 'text', required: true },
    {
      name: 'subtitle',
      type: 'textarea',
      admin: { description: 'Optional short line under the heading.' },
    },
    {
      name: 'details',
      type: 'textarea',
      admin: { description: 'One line per row, e.g. the date and the venue.' },
    },
    richTextField({
      name: 'body',
      enabledCollections: [...CARD_TARGET_COLLECTIONS],
    }),
    {
      name: 'image',
      label: 'Photo',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { contains: 'image' } },
    },
    cropField,
    { name: 'buttonLabel', label: 'Button label', type: 'text', required: true },
    {
      name: 'link',
      label: 'Button goes to',
      type: 'group',
      fields: [
        {
          name: 'type',
          type: 'radio',
          defaultValue: 'internal',
          options: [
            { label: 'A page on this site', value: 'internal' },
            { label: 'Another website (https)', value: 'external' },
          ],
        },
        {
          name: 'internal',
          label: 'Page',
          type: 'relationship',
          relationTo: [...CARD_TARGET_COLLECTIONS],
          admin: {
            condition: (_, sibling) => sibling?.type !== 'external',
            description: 'Only a published page can be chosen when you publish the card.',
          },
        },
        {
          name: 'external',
          label: 'Address',
          type: 'text',
          admin: {
            condition: (_, sibling) => sibling?.type === 'external',
            placeholder: 'https://',
          },
          validate: (value: unknown, { siblingData }: { siblingData: Partial<LinkValue> }) => {
            if (siblingData?.type !== 'external') return true
            return isHttpsUrl(typeof value === 'string' ? value : null) || 'Use a full address starting with https://'
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'showOnHome', label: 'Show on the homepage', type: 'checkbox', defaultValue: false },
        {
          name: 'showOnPages',
          label: 'Show on pages',
          type: 'select',
          hasMany: true,
          options: SITE_PAGE_KEY_OPTIONS.filter((option) => option.value !== 'home'),
        },
        {
          name: 'sortOrder',
          label: 'Order',
          type: 'number',
          defaultValue: 0,
          required: true,
        },
      ],
    },
    {
      name: 'archived',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Archived cards do not appear on any page.',
      },
    },
  ],
  hooks: {
    beforeValidate: [validateBody],
    beforeChange: [publishGuardHook(() => 'homepage'), destinationRule],
    afterChange: [revalidatePreviewCardsAfterChange, auditContentAfterChange],
    afterDelete: [revalidatePreviewCardsAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
