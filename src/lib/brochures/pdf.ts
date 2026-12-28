export const MAX_BROCHURE_PDF_BYTES = 30 * 1024 * 1024

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d] as const // "%PDF-"

/**
 * Checks that the leading bytes match the `%PDF-` signature (FR-BR-2).
 */
export function isPdfSignature(bytes: Uint8Array | Buffer | null | undefined): boolean {
  if (!bytes || bytes.length < PDF_MAGIC.length) {
    return false
  }
  for (let i = 0; i < PDF_MAGIC.length; i += 1) {
    if (bytes[i] !== PDF_MAGIC[i]) {
      return false
    }
  }
  return true
}

/**
 * Formats byte count to MB with one decimal when fractional (e.g. "24 MB", "4.3 MB").
 */
export function formatSize(bytes: number | null | undefined): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) {
    return ''
  }
  const mb = bytes / (1024 * 1024)
  if (mb >= 0.1) {
    const rounded = Math.round(mb * 10) / 10
    return Number.isInteger(rounded) ? `${rounded} MB` : `${rounded.toFixed(1)} MB`
  }
  const kb = Math.max(1, Math.round(bytes / 1024))
  return `${kb} KB`
}
