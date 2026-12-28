import type { CollectionConfig, FilterOptions, Validate, Where } from 'payload'

import { SLOT_GROUPS, validateSlot, type SlotStat } from '@/lib/statistics/slots'

import { fieldAccess, hiddenUnless, publishGuardHook, splitAreaAccess } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'
import {
  revalidateStatisticsAfterChange,
  revalidateStatisticsAfterDelete,
} from '../hooks/revalidateTag'

type Rel = string | { id: string } | null | undefined
const idOf = (v: Rel): string | null => (v && typeof v === 'object' ? v.id : (v ?? null))

/** The picker offers only figures that can be placed here (FR-ST-4, FR-ST-5). The server `validate` is the real check. */
const placeable: FilterOptions = ({ siblingData }) => {
  const product = idOf((siblingData as { product?: Rel } | undefined)?.product)
  const and: Where[] = [
    { _status: { equals: 'published' } },
    { archived: { not_equals: true } },
  ]
  if (product) and.push({ product: { equals: product } })
  return { and }
}

const validateStatistics: Validate = async (value, { req, siblingData }) => {
  const ids = (Array.isArray(value) ? value : [])
    .map((v) => idOf(v as Rel))
    .filter(Boolean) as string[]
  const sibling = siblingData as { maxItems?: number; product?: Rel }
  const maxItems = typeof sibling?.maxItems === 'number' ? sibling.maxItems : Infinity
  if (!ids.length) return true
  const { docs } = await req.payload.find({
    collection: 'statistics',
    where: { id: { in: ids } },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  const byId = new Map(docs.map((d) => [d.id, d]))
  const stats: SlotStat[] = ids.map((id) => {
    const d = byId.get(id)
    return {
      id,
      label: d?.label,
      productId: idOf(d?.product as Rel),
      status: d?._status,
      archived: d?.archived,
      illustrative: d?.illustrative,
    }
  })
  const errors = validateSlot({ maxItems, productId: idOf(sibling?.product) }, stats)
  return errors.length ? errors.join(' ') : true
}

const settingsOnly = fieldAccess('settings.manage')

/**
 * Placement slots (Notion #25): seeded rows, one per place on the site that shows figures.
 * Editors only choose and order the figures; drafts let a placement change be previewed and published.
 */
export const PlacementSlots: CollectionConfig = {
  slug: 'placement-slots',
  labels: { singular: 'Statistic placement', plural: 'Statistic placements' },
  access: splitAreaAccess({
    field: 'group',
    value: 'homepage',
    matchArea: 'homepage',
    otherArea: 'pages',
    createDelete: 'settings.manage',
  }),
  admin: {
    hidden: hiddenUnless('homepage.edit', 'pages.edit'),
    defaultColumns: ['label', 'group', 'maxItems', '_status'],
    group: 'Homepage',
    useAsTitle: 'label',
    description:
      'Where figures from Statistics appear. Placing a figure in one section never places it anywhere else.',
  },
  defaultSort: 'key',
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: { create: settingsOnly, update: () => false },
      admin: { readOnly: true, position: 'sidebar' },
    },
    { name: 'label', type: 'text', required: true, access: { update: settingsOnly } },
    {
      name: 'group',
      type: 'select',
      required: true,
      options: SLOT_GROUPS.map((value) => ({
        value,
        label: value[0].toUpperCase() + value.slice(1),
      })),
      access: { create: settingsOnly, update: settingsOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      access: { create: settingsOnly, update: settingsOnly },
      admin: {
        position: 'sidebar',
        description: 'When set, only this product’s figures fit here.',
      },
    },
    {
      name: 'maxItems',
      label: 'Limit',
      type: 'number',
      required: true,
      min: 1,
      max: 4,
      access: { create: settingsOnly, update: settingsOnly },
      admin: { position: 'sidebar' },
    },
    {
      name: 'statistics',
      label: 'Figures',
      type: 'relationship',
      relationTo: 'statistics',
      hasMany: true,
      filterOptions: placeable,
      validate: validateStatistics,
      admin: {
        isSortable: true,
        description:
          'Published figures only, in the order shown. Illustrative and archived figures can’t be placed.',
      },
    },
  ],
  hooks: {
    beforeChange: [publishGuardHook((doc) => (doc.group === 'homepage' ? 'homepage' : 'pages'))],
    afterChange: [revalidateStatisticsAfterChange, auditContentAfterChange],
    afterDelete: [revalidateStatisticsAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
