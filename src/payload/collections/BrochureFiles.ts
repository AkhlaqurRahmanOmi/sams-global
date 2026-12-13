import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { APIError, type CollectionBeforeValidateHook, type CollectionConfig } from 'payload'

import { areaAccess, hiddenUnless } from '../access/guards'
import { auditContentAfterDelete } from '../hooks/audit'
import { revalidateBrochuresAfterChange, revalidateBrochuresAfterDelete } from '../hooks/revalidateTag'

import { isPdfSignature, MAX_BROCHURE_PDF_BYTES } from '@/lib/brochures/pdf'

const dirname = path.dirname(fileURLToPath(import.meta.url))

async function readLeadingBytes(file: {
  data?: Buffer
  tempFilePath?: string
}): Promise<Uint8Array | null> {
  if (file.data && file.data.length > 0) {
    return file.data.subarray(0, 8)
  }
  if (file.tempFilePath) {
    const content = await readFile(file.tempFilePath)
    return content.subarray(0, 8)
  }
  return null
}

const validatePdfUpload: CollectionBeforeValidateHook = async ({ req }) => {
  const file = req.file
  if (!file) {
    return
  }

  if (typeof file.size === 'number' && file.size > MAX_BROCHURE_PDF_BYTES) {
    throw new APIError('PDF files must be 30 MB or smaller.', 400)
  }

  const head = await readLeadingBytes(file)
  if (!isPdfSignature(head)) {
    throw new APIError("This file isn't a PDF.", 400)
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
  ],
  hooks: {
    beforeValidate: [validatePdfUpload],
    // Spec 15 (#18): file size and availability show on the public brochure pages.
    afterChange: [revalidateBrochuresAfterChange],
    afterDelete: [revalidateBrochuresAfterDelete, auditContentAfterDelete],
  },
  upload: {
    mimeTypes: ['application/pdf'],
    staticDir: path.resolve(dirname, '../../../storage/brochures'),
  },
}
