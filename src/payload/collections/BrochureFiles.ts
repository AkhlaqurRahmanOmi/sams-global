import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  APIError,
  type CollectionBeforeChangeHook,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
} from 'payload'

import { isPdfSignature, MAX_BROCHURE_PDF_BYTES } from '@/lib/brochures/pdf'
import { readPdfPageCountAndCover, type RenderedPdfCover } from '@/lib/brochures/renderCover'

import { areaAccess, hiddenUnless } from '../access/guards'
import { auditContentAfterDelete } from '../hooks/audit'
import { revalidateBrochuresAfterChange, revalidateBrochuresAfterDelete } from '../hooks/revalidateTag'

const dirname = path.dirname(fileURLToPath(import.meta.url))
export const BROCHURE_FILES_STATIC_DIR = path.resolve(dirname, '../../../storage/brochures')

const COVER_CONTEXT_KEY = 'brochurePdfCover'

async function readUploadBytes(file: {
  data?: Buffer
  tempFilePath?: string
}): Promise<Buffer | null> {
  if (file.data && file.data.length > 0) {
    return file.data
  }
  if (file.tempFilePath) {
    return readFile(file.tempFilePath)
  }
  return null
}

/**
 * FR-BR-2 & FR-BR-3: check `%PDF-` signature, <= 30 MB, read page count and render page 1
 * to JPEG via pdfjs-dist + @napi-rs/canvas + sharp. Rejects upload clearly if either fails.
 */
const validateAndRenderPdfUpload: CollectionBeforeValidateHook = async ({ req }) => {
  const file = req.file
  if (!file) {
    return
  }

  if (typeof file.size === 'number' && file.size > MAX_BROCHURE_PDF_BYTES) {
    throw new APIError('PDF files must be 30 MB or smaller.', 400)
  }

  const bytes = await readUploadBytes(file)
  if (!bytes || !isPdfSignature(bytes)) {
    throw new APIError("This file isn't a PDF.", 400)
  }

  try {
    const rendered = await readPdfPageCountAndCover(bytes)
    if (req.context) {
      req.context[COVER_CONTEXT_KEY] = rendered
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    throw new APIError(
      `We couldn't read that PDF (${msg}). Nothing was changed; visitors still get the current version.`,
      400,
    )
  }
}

const storeGeneratedCover: CollectionBeforeChangeHook = async ({ data, req }) => {
  const rendered = req.context?.[COVER_CONTEXT_KEY] as RenderedPdfCover | undefined
  if (!rendered) return data

  const baseTitle =
    (typeof data?.title === 'string' && data.title.trim()) ||
    (typeof req.file?.name === 'string' && req.file.name.replace(/\.pdf$/i, '')) ||
    'Brochure'

  const safeSlug = baseTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'brochure'

  const coverMedia = await req.payload.create({
    collection: 'media',
    data: {
      alt: `${baseTitle} cover`,
    },
    file: {
      data: rendered.jpegBuffer,
      mimetype: 'image/jpeg',
      name: `${safeSlug}-page-1.jpg`,
      size: rendered.jpegBuffer.length,
    },
    overrideAccess: true,
    req,
  })

  return {
    ...data,
    pageCount: rendered.pageCount,
    pageOneCover: coverMedia.id,
  }
}

export const BrochureFiles: CollectionConfig = {
  slug: 'brochure-files',
  access: areaAccess('brochures', { publicRead: false }),
  admin: {
    hidden: hiddenUnless('brochures.edit'),
    group: 'Brochures',
    useAsTitle: 'filename',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
    },
    {
      name: 'pageCount',
      label: 'Page count',
      type: 'number',
      admin: { readOnly: true },
    },
    {
      name: 'pageOneCover',
      label: 'Page one cover',
      type: 'relationship',
      relationTo: 'media',
      admin: { readOnly: true },
    },
  ],
  hooks: {
    beforeValidate: [validateAndRenderPdfUpload],
    beforeChange: [storeGeneratedCover],
    // Spec 15 (#18): file size and availability show on the public brochure pages.
    afterChange: [revalidateBrochuresAfterChange],
    afterDelete: [revalidateBrochuresAfterDelete, auditContentAfterDelete],
  },
  upload: {
    mimeTypes: ['application/pdf'],
    staticDir: BROCHURE_FILES_STATIC_DIR,
  },
}
