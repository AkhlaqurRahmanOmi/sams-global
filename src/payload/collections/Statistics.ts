import {
  type Access,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type Where,
} from 'payload'

import { can } from '@/lib/access/can'
import { formatStat, STAT_FORMATS } from '@/lib/statistics/format'

import { areaAccess, hiddenUnless, loadAccessUser, publishGuardHook } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'
import {
  revalidateStatisticsAfterChange,
  revalidateStatisticsAfterDelete,
} from '../hooks/revalidateTag'

/**
 * What anyone may read without `homepage.edit`: published, not archived (FR-EV-5). Published illustrative figures
 * are public and render marked as illustrative (FR-ST-5 as changed by the human, 2026-12-14).
 */
export const PUBLIC_STATISTICS: Where = {
  and: [{ _status: { equals: 'published' } }, { archived: { not_equals: true } }],
}

const read: Access = async ({ req }) =>
  can(await loadAccessUser(req), 'homepage.edit') ? true : PUBLIC_STATISTICS

/** Title shown in lists and pickers: "{display} {label}", e.g. "53,458 Commission claims recorded". */
const setTitle: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const merged = { ...(originalDoc ?? {}), ...(data ?? {}) }
  if (typeof merged.value === 'number' && merged.format && merged.label) {
    data.title = `${formatStat({ value: merged.value, format: merged.format })} ${merged.label}`
  }
  return data
}

function isDraftSave(query: unknown): boolean {
  const draft = (query as Record<string, unknown> | undefined)?.draft
  return draft === true || draft === 'true'
}

/** Archiving removes the figure from every slot that holds it (as drawn: "Archive and remove from these places"). */
const removeArchivedFromSlots: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (!doc.archived || isDraftSave(req.query) || req.context?.skipStatHook) return doc
  const { docs: slots } = await req.payload.find({
    collection: 'placement-slots',
    where: { statistics: { contains: doc.id } },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  const previous = { ...req.context }
  for (const slot of slots) {
    const ids = (slot.statistics ?? []).map((s) => (typeof s === 'object' ? s.id : s))
    req.context.systemChange = true
    req.context.skipStatHook = true
    req.context.auditDetail = `removed archived statistic ${doc.title ?? doc.id}`
    await req.payload.update({
      collection: 'placement-slots',
      id: slot.id,
      data: { statistics: ids.filter((id) => id !== doc.id) },
      overrideAccess: true,
      req,
    })
  }
  req.context.systemChange = previous.systemChange
  req.context.skipStatHook = previous.skipStatHook
  req.context.auditDetail = previous.auditDetail
  return doc
}

export const Statistics: CollectionConfig = {
  slug: 'statistics',
  labels: { singular: 'Website statistic', plural: 'Website statistics' },
  access: { ...areaAccess('homepage'), read },
  admin: {
    hidden: hiddenUnless('homepage.edit'),
    defaultColumns: ['title', 'product', 'illustrative', 'archived', '_status'],
    group: 'Homepage',
    useAsTitle: 'title',
    description:
      'Approved figures. Each place on the site that shows figures picks from here (Placement slots).',
    components: {
      views: {
        list: { Component: '/payload/admin/views/StatisticsView#StatisticsView' },
        edit: { root: { Component: '/payload/admin/views/StatisticsView#StatisticsView' } },
      },
    },
  },
  defaultSort: 'title',
  fields: [
    {
      name: 'title',
      type: 'text',
      admin: { hidden: true },
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'value',
          type: 'number',
          required: true,
          admin: {
            description:
              'In the base unit: pounds for money (102800000 for £102.8m), the count for numbers, whole percent.',
          },
        },
        {
          name: 'format',
          type: 'select',
          required: true,
          defaultValue: 'number',
          options: STAT_FORMATS.map((value) => ({
            value,
            label: {
              number: 'Number (53,458)',
              'gbp-millions': 'Pounds, millions (£102.8m)',
              gbp: 'Pounds (£1,250)',
              percent: 'Percent (89%)',
            }[value],
          })),
        },
      ],
    },
    {
      name: 'display',
      type: 'ui',
      label: 'Shows as',
      admin: {
        components: { Field: '/payload/views/StatDisplay/StatDisplay#StatDisplay' },
      },
    },
    { name: 'label', type: 'text', required: true },
    {
      name: 'note',
      label: 'Reporting note',
      type: 'textarea',
      admin: { description: 'Shown once under a set of figures that share it.' },
    },
    {
      name: 'illustrative',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'A placeholder figure. Once published and placed, it shows with a note that it is illustrative.',
      },
    },
    {
      name: 'archived',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Archiving removes this figure from every place it is shown.',
      },
    },
    {
      name: 'usedOn',
      type: 'ui',
      label: 'Used on',
      admin: {
        position: 'sidebar',
        components: { Field: '/payload/views/StatUsedOn/StatUsedOn#StatUsedOn' },
      },
    },
  ],
  hooks: {
    beforeChange: [publishGuardHook(() => 'homepage'), setTitle],
    afterChange: [
      removeArchivedFromSlots,
      revalidateStatisticsAfterChange,
      auditContentAfterChange,
    ],
    afterDelete: [revalidateStatisticsAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
