import { APIError, type Access, type CollectionConfig, type PayloadRequest } from 'payload'
import { revalidateTag } from 'next/cache'

import { can } from '@/lib/access/can'
import { validatePageInternalRefs } from '@/lib/pages/refs'
import { toCreatedPageContent } from '@/lib/pages/serialize'
import { normalizePageSlug, validatePageSlug } from '@/lib/pages/slug'
import { POLICIES } from '@/lib/policies'

import {
  areaAccess,
  loadAccessUser,
  publishGuardHook,
} from '../access/guards'
import { PAGE_BLOCKS } from '../blocks/pageBlocks'
import { pagesLifecycleEndpoints } from '../endpoints/pagesLifecycle'
import { hrefField } from '../fields/href'
import { seoTab } from '../fields/seo'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'

export const PAGES_CACHE_TAG = 'pages'

const baseArea = areaAccess('pages')

const pagesCollectionAccess: {
  read: Access
  readVersions: Access
  create: Access
  update: Access
  delete: Access
} = {
  read: baseArea.read,
  readVersions: baseArea.readVersions,
  create: baseArea.create,
  update: baseArea.update,
  delete: async ({ req }) => {
    const user = await loadAccessUser(req)
    return Boolean(user && can(user, 'pages.publish') && user.role && typeof user.role === 'object' && user.role.fullAccess)
  },
}

const STATIC_OK_PATHS = new Set<string>([
  '/',
  '/institutions/',
  '/agencies/',
  '/about/',
  '/contact/',
  '/book-a-demo/',
  '/brochures/',
  '/events-and-insights/',
  '/agent-maturity-programme/',
  '/what-our-partners-say/',
  '/products/sams-pay/savings-calculator/',
  '/products/sams-crm/pricing/',
  '/products/sams-crm/free-trial/',
  ...POLICIES.map((p) => p.route),
])

function withTrailingSlash(path: string): string {
  if (path === '/') return '/'
  return path.endsWith('/') ? path : `${path}/`
}

async function resolveRouteStatusForReq(
  req: PayloadRequest,
  rawPath: string,
): Promise<{ published: boolean; archived?: boolean; label: string } | null> {
  const path = withTrailingSlash(rawPath.split(/[?#]/)[0] || '/')
  if (STATIC_OK_PATHS.has(path)) {
    return { published: true, archived: false, label: path }
  }

  const productMatch = /^\/products\/([a-z0-9-]+)\/$/.exec(path)
  if (productMatch) {
    const found = await req.payload.find({
      collection: 'products',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
      where: { slug: { equals: productMatch[1] } },
    })
    const doc = found.docs?.[0] as { _status?: string; name?: string } | undefined
    return doc
      ? { published: doc._status === 'published', archived: false, label: doc.name ?? path }
      : null
  }

  const eventMatch = /^\/events-and-insights\/([a-z0-9-]+)\/$/.exec(path)
  if (eventMatch) {
    const found = await req.payload.find({
      collection: 'events',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
      where: { slug: { equals: eventMatch[1] } },
    })
    const doc = found.docs?.[0] as { _status?: string; archived?: boolean; title?: string } | undefined
    return doc
      ? {
          published: doc._status === 'published',
          archived: Boolean(doc.archived),
          label: doc.title ?? path,
        }
      : null
  }

  const brochureMatch = /^\/brochures\/([a-z0-9-]+)\/$/.exec(path)
  if (brochureMatch) {
    const found = await req.payload.find({
      collection: 'brochures',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
      where: { slug: { equals: brochureMatch[1] } },
    })
    const doc = found.docs?.[0] as { _status?: string; title?: string } | undefined
    return doc ? { published: doc._status === 'published', archived: false, label: doc.title ?? path } : null
  }

  const slug = path.replace(/^\/|\/$/g, '')
  const pageRes = await req.payload.find({
    collection: 'pages',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
    where: {
      and: [{ slug: { equals: slug } }, { replacementOf: { exists: false } }],
    },
  })
  const page = pageRes.docs?.[0] as { _status?: string; archived?: boolean; title?: string } | undefined
  if (page) {
    return {
      published: page._status === 'published',
      archived: Boolean(page.archived),
      label: page.title ?? path,
    }
  }
  return null
}

function safeRevalidatePages(context?: Record<string, unknown>) {
  if (!context?.disableRevalidate) {
    try {
      revalidateTag(PAGES_CACHE_TAG, { expire: 0 })
    } catch {
      // Safe no-op outside Next.js request context (e.g. unit/integration tests)
    }
  }
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  access: pagesCollectionAccess,
  endpoints: pagesLifecycleEndpoints,
  admin: {
    useAsTitle: 'title',
    group: 'Pages',
    components: {
      views: {
        list: { Component: '/payload/admin/views/PagesListView#PagesListView' },
        edit: { root: { Component: '/payload/admin/views/PagesEditView#PagesEditView' } },
      },
    },
  },
  defaultSort: '-updatedAt',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'starter',
      type: 'select',
      required: true,
      defaultValue: 'blank',
      options: [
        { label: 'Blank page', value: 'blank' },
        { label: 'Event', value: 'event' },
        { label: 'Product launch', value: 'launch' },
        { label: 'Programme introduction', value: 'programme' },
      ],
    },
    {
      name: 'archived',
      type: 'checkbox',
      defaultValue: false,
      index: true,
    },
    {
      name: 'archivedAt',
      type: 'date',
    },
    {
      name: 'everPublished',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'replacementOf',
      type: 'relationship',
      relationTo: 'pages',
      index: true,
    },
    {
      name: 'inNav',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'navLabel',
      type: 'text',
    },
    {
      name: 'hero',
      type: 'group',
      fields: [
        { name: 'headline', type: 'text' },
        { name: 'subtitle', type: 'textarea' },
        { name: 'details', type: 'textarea' },
        { name: 'primaryLabel', type: 'text' },
        hrefField({ name: 'primaryHref', label: 'Primary button link' }),
        { name: 'secondaryLabel', type: 'text' },
        hrefField({ name: 'secondaryHref', label: 'Secondary button link' }),
        { name: 'useOwnPhoto', type: 'checkbox', defaultValue: false },
        { name: 'media', type: 'relationship', relationTo: 'media' },
        { name: 'imageSrc', type: 'text' },
        { name: 'imageAlt', type: 'text' },
        { name: 'focalX', type: 'number', defaultValue: 50, min: 0, max: 100 },
        { name: 'focalY', type: 'number', defaultValue: 50, min: 0, max: 100 },
        { name: 'zoom', type: 'number', defaultValue: 1, min: 1, max: 3 },
      ],
    },
    {
      name: 'sections',
      type: 'array',
      fields: [
        {
          name: 'layout',
          type: 'select',
          required: true,
          defaultValue: 'full',
          options: ['full', 'halves', 'main-side', 'side-main'],
        },
        {
          name: 'bg',
          type: 'select',
          required: true,
          defaultValue: 'white',
          options: ['white', 'pale', 'teal'],
        },
        { name: 'heading', type: 'text' },
        { name: 'hidden', type: 'checkbox', defaultValue: false },
        { name: 'splitAt', type: 'number' },
        { name: 'leftBlocks', type: 'blocks', blocks: PAGE_BLOCKS },
        { name: 'rightBlocks', type: 'blocks', blocks: PAGE_BLOCKS },
      ],
    },
    {
      type: 'tabs',
      tabs: [seoTab],
    },
  ],
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        if (!data || typeof data !== 'object') return data
        const isReplacement = Boolean(data.replacementOf ?? originalDoc?.replacementOf)
        if (isReplacement) return data

        const rawSlug = typeof data.slug === 'string' ? data.slug : originalDoc?.slug
        if (typeof rawSlug === 'string') {
          const normalized = normalizePageSlug(rawSlug)
          data.slug = normalized
          const existing = await req.payload.find({
            collection: 'pages',
            depth: 0,
            limit: 500,
            overrideAccess: true,
            req,
            select: { slug: true, title: true, _status: true, archived: true, replacementOf: true },
          })
          const slugCheck = validatePageSlug(normalized, {
            currentId: originalDoc?.id,
            existingPages: existing.docs as Array<{
              id: string
              slug: string
              title?: string | null
              _status?: string | null
              archived?: boolean | null
              replacementOf?: string | null
            }>,
          })
          if (slugCheck !== true) {
            throw new APIError(slugCheck, 400)
          }
        }
        return data
      },
    ],
    beforeChange: [
      publishGuardHook(() => 'pages'),
      async ({ data, originalDoc, req }) => {
        const merged = { ...(originalDoc ?? {}), ...(data ?? {}) } as Record<string, unknown>
        if (merged._status === 'published') {
          if (merged.replacementOf && !req.context?.allowPublishReplacement) {
            throw new APIError(
              'Replacement drafts cannot be published directly; use Publish replacement.',
              403,
            )
          }

          const content = toCreatedPageContent(merged)
          const refCheck = await validatePageInternalRefs({
            page: content,
            resolveRouteStatus: (p) => resolveRouteStatusForReq(req, p),
            resolveBrochureStatus: async (slug) => {
              const found = await req.payload.find({
                collection: 'brochures',
                depth: 0,
                limit: 1,
                overrideAccess: true,
                req,
                where: { slug: { equals: slug } },
              })
              const b = found.docs?.[0] as { _status?: string; title?: string } | undefined
              return b ? { published: b._status === 'published', label: b.title ?? slug } : null
            },
            resolveStatisticStatus: async (id) => {
              const st = (await req.payload
                .findByID({ collection: 'statistics', id, depth: 0, overrideAccess: true, req })
                .catch(() => null)) as { _status?: string; archived?: boolean; label?: string } | null
              return st
                ? {
                    published: st._status === 'published',
                    archived: Boolean(st.archived),
                    label: st.label ?? id,
                  }
                : null
            },
          })
          if (refCheck !== true) {
            throw new APIError(refCheck, 400)
          }

          data.everPublished = true
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, req }) => {
        safeRevalidatePages(req.context)
        return doc
      },
      auditContentAfterChange,
    ],
    afterDelete: [
      async ({ doc, req }) => {
        safeRevalidatePages(req.context)
        return doc
      },
      auditContentAfterDelete,
    ],
  },
  versions: {
    drafts: true,
  },
}
