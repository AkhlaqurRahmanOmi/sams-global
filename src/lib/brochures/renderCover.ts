import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

import { isPdfSignature } from './pdf'

export type RenderedPdfCover = {
  pageCount: number
  jpegBuffer: Buffer
  width: number
  height: number
}

/**
 * Reads page count and renders page one of a PDF buffer into a JPEG cover (spec 19, FR-BR-3, P-5).
 * Runs on the server only using `pdfjs-dist` + `@napi-rs/canvas` + `sharp`.
 */
export async function readPdfPageCountAndCover(
  bytes: Uint8Array,
  targetWidth = 640,
): Promise<RenderedPdfCover> {
  if (!isPdfSignature(bytes)) {
    throw new Error('the file doesn’t start like a PDF')
  }

  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const { createCanvas } = await import('@napi-rs/canvas')

  if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(
      path.resolve('node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs'),
    ).href
  }

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  })

  const doc = await loadingTask.promise
  try {
    const pageCount = doc.numPages
    if (!(pageCount > 0)) {
      throw new Error('no pages found')
    }

    const page = await doc.getPage(1)
    const baseViewport = page.getViewport({ scale: 1 })
    const scale = targetWidth / Math.max(1, baseViewport.width)
    const viewport = page.getViewport({ scale })

    const width = Math.max(1, Math.round(viewport.width))
    const height = Math.max(1, Math.round(viewport.height))
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')

    // Fill white background so transparent PDFs render cleanly as JPEG.
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, width, height)

    await page.render({
      canvasContext: ctx as unknown as CanvasRenderingContext2D,
      canvas: canvas as unknown as HTMLCanvasElement,
      viewport,
    }).promise

    const pngBuffer = canvas.toBuffer('image/png')
    const jpegBuffer = await sharp(pngBuffer).jpeg({ quality: 82 }).toBuffer()

    return { pageCount, jpegBuffer, width, height }
  } finally {
    await (doc as { destroy?: () => Promise<void> }).destroy?.()
  }
}
