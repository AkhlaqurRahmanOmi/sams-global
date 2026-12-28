import { open } from 'node:fs/promises'
import path from 'node:path'
import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
} from 'payload'

import { isPdfSignature } from '@/lib/brochures/pdf'

import { areaAccess, hiddenUnless, publishGuardHook } from '../access/guards'
import { auditContentAfterChange, auditContentAfterDelete } from '../hooks/audit'
import { BROCHURE_FILES_STATIC_DIR } from './BrochureFiles'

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

const PENDING_VERSION_CTX = 'pendingBrochureVersion'

type PendingBrochureVersion = {
  version: number
  fileId: string
  pageCount?: number
  sizeBytes?: number
  prevFileId?: string
  prevVersion?: number
  prevPageCount?: number
}

function relationId(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id?: unknown }).id
    return typeof id === 'string' && id.trim() ? id : undefined
  }
  return undefined
}

async function verifyPdfHeaderOnDisk(filename: unknown): Promise<boolean> {
  if (typeof filename !== 'string' || !filename.trim()) return false
  const safeName = path.basename(filename)
  const filePath = path.join(BROCHURE_FILES_STATIC_DIR, safeName)
  try {
    const fh = await open(filePath, 'r')
    try {
      const head = Buffer.alloc(5)
      const { bytesRead } = await fh.read(head, 0, 5, 0)
      return bytesRead === 5 && isPdfSignature(head)
    } finally {
      await fh.close()
    }
  } catch {
    return false
  }
}

/**
 * FR-BR-4 & FR-BR-5:
 * - Sync pageCount and pageOneCover from the selected brochure-files upload, preferring
 *   pageOneCover when `useCoverFromPdf` is checked or no manual cover is set.
 * - On publish, verify the referenced PDF exists on disk with `%PDF-`, and when replacing
 *   the live PDF file, bump `version` from n to n + 1 so `brochure-versions` keeps history.
 */
const syncCoverAndPublishVersion: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
}) => {
  if (!data || req.context?.clearingFeatured || req.context?.skipBrochureSync) {
    return data
  }

  const fileId = relationId(data.file) ?? relationId(originalDoc?.file)
  const useCoverFromPdf =
    typeof data.useCoverFromPdf === 'boolean'
      ? data.useCoverFromPdf
      : typeof originalDoc?.useCoverFromPdf === 'boolean'
        ? originalDoc.useCoverFromPdf
        : true

  let fileDoc: Record<string, unknown> | null = null
  if (fileId) {
    try {
      fileDoc = (await req.payload.findByID({
        collection: 'brochure-files',
        id: fileId,
        depth: 0,
        overrideAccess: true,
        req,
      })) as unknown as Record<string, unknown>
    } catch {
      fileDoc = null
    }
  }

  if (fileDoc) {
    if (typeof fileDoc.pageCount === 'number' && fileDoc.pageCount >= 1) {
      data.pageCount = fileDoc.pageCount
    }
    const generatedCoverId = relationId(fileDoc.pageOneCover)
    if (generatedCoverId) {
      data.pageOneCover = generatedCoverId
      const currentCoverId = relationId(data.cover) ?? relationId(originalDoc?.cover)
      if (useCoverFromPdf || !currentCoverId) {
        data.cover = generatedCoverId
      }
    }
  } else if (useCoverFromPdf) {
    const existingAutoCover = relationId(data.pageOneCover) ?? relationId(originalDoc?.pageOneCover)
    if (existingAutoCover) {
      data.cover = existingAutoCover
    }
  }

  if (data._status === 'published') {
    if (!fileId || !fileDoc) {
      throw new APIError(
        'Upload a valid PDF file before publishing this brochure. Nothing was changed; visitors still get the current version.',
        400,
      )
    }

    const pdfOk = req.context?.skipBrochureDiskCheck
      ? true
      : await verifyPdfHeaderOnDisk(fileDoc.filename)
    if (!pdfOk) {
      throw new APIError(
        "We couldn't verify the PDF file on disk. Nothing was changed; visitors still get the current version.",
        400,
      )
    }

    let prevPublishedFileId: string | undefined
    let prevPublishedVersion = 1
    let prevPublishedPageCount: number | undefined

    if (originalDoc?.id) {
      try {
        const liveDoc = (await req.payload.findByID({
          collection: 'brochures',
          id: originalDoc.id,
          depth: 0,
          draft: false,
          overrideAccess: true,
          req,
        })) as unknown as Record<string, unknown>
        if (liveDoc && liveDoc._status === 'published') {
          prevPublishedFileId = relationId(liveDoc.file)
          prevPublishedVersion =
            typeof liveDoc.version === 'number' && liveDoc.version >= 1 ? liveDoc.version : 1
          prevPublishedPageCount =
            typeof liveDoc.pageCount === 'number' ? liveDoc.pageCount : undefined
        }
      } catch {
        // First publish (no published version yet).
      }
    }

    const currentVersion =
      typeof data.version === 'number' && data.version >= 1
        ? data.version
        : typeof originalDoc?.version === 'number' && originalDoc.version >= 1
          ? originalDoc.version
          : 1

    let nextVersion = currentVersion
    const isReplacingPublishedPdf =
      Boolean(prevPublishedFileId) && prevPublishedFileId !== fileId
    if (isReplacingPublishedPdf) {
      nextVersion = prevPublishedVersion + 1
      data.version = nextVersion
    }

    if (req.context) {
      req.context[PENDING_VERSION_CTX] = {
        version: nextVersion,
        fileId,
        pageCount: typeof data.pageCount === 'number' ? data.pageCount : undefined,
        sizeBytes: typeof fileDoc.filesize === 'number' ? fileDoc.filesize : undefined,
        prevFileId: isReplacingPublishedPdf ? prevPublishedFileId : undefined,
        prevVersion: isReplacingPublishedPdf ? prevPublishedVersion : undefined,
        prevPageCount: isReplacingPublishedPdf ? prevPublishedPageCount : undefined,
      } satisfies PendingBrochureVersion
    }
  }

  return data
}

const recordPublishedBrochureVersion: CollectionAfterChangeHook = async ({ doc, req }) => {
  const pending = req.context?.[PENDING_VERSION_CTX] as PendingBrochureVersion | undefined
  if (!pending || !doc?.id) return doc
  delete req.context[PENDING_VERSION_CTX]

  const ensureVersionRow = async (
    version: number,
    fileId: string,
    pageCount?: number,
    sizeBytes?: number,
  ) => {
    const existing = await req.payload.find({
      collection: 'brochure-versions',
      where: {
        and: [{ brochure: { equals: doc.id } }, { version: { equals: version } }],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (existing.docs.length > 0) return

    await req.payload.create({
      collection: 'brochure-versions',
      data: {
        brochure: doc.id,
        version,
        file: fileId,
        pageCount,
        sizeBytes,
        publishedAt: new Date().toISOString(),
        publishedBy: req.user?.id,
      },
      overrideAccess: true,
      req,
    })
  }

  if (pending.prevFileId && typeof pending.prevVersion === 'number') {
    await ensureVersionRow(pending.prevVersion, pending.prevFileId, pending.prevPageCount)
  }
  await ensureVersionRow(pending.version, pending.fileId, pending.pageCount, pending.sizeBytes)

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
    components: {
      views: {
        list: {
          Component: '/payload/admin/views/BrochuresView#BrochuresView',
        },
        edit: {
          root: {
            Component: '/payload/admin/views/BrochuresView#BrochuresView',
          },
        },
      },
    },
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
      name: 'useCoverFromPdf',
      label: 'Use page one of the PDF',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'pageOneCover',
      label: 'Page one cover',
      type: 'relationship',
      relationTo: 'media',
      admin: {
        readOnly: true,
      },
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
      syncCoverAndPublishVersion,
    ],
    afterChange: [
      clearOtherFeaturedBrochures,
      recordPublishedBrochureVersion,
      revalidateBrochuresAfterChange,
      auditContentAfterChange,
    ],
    afterDelete: [revalidateBrochuresAfterDelete, auditContentAfterDelete],
  },
  versions: {
    drafts: true,
  },
}
