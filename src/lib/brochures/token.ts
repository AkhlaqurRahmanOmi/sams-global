import { createHmac, timingSafeEqual } from 'node:crypto'

export const BROCHURE_TOKEN_TTL_MS = 10 * 60 * 1000

export interface BrochureTokenPayload {
  requestId: string
  slug: string
  expiresAt: number
}

export type VerifyTokenResult =
  | { ok: true; payload: BrochureTokenPayload }
  | { ok: false; reason: 'bad' | 'expired' | 'slug' }

function signPart(encodedPayload: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(encodedPayload).digest()
}

export function signDownloadToken(payload: BrochureTokenPayload, secret: string): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const signature = signPart(encodedPayload, secret).toString('base64url')
  return `${encodedPayload}.${signature}`
}

export function verifyDownloadToken(
  token: string | null | undefined,
  expectedSlug: string,
  secret: string,
  now: number = Date.now(),
): VerifyTokenResult {
  if (!token || !secret) {
    return { ok: false, reason: 'bad' }
  }

  const parts = token.split('.')
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { ok: false, reason: 'bad' }
  }

  const [encodedPayload, providedSigB64] = parts

  let providedSig: Buffer
  try {
    providedSig = Buffer.from(providedSigB64, 'base64url')
  } catch {
    return { ok: false, reason: 'bad' }
  }

  const expectedSig = signPart(encodedPayload, secret)
  if (
    providedSig.length !== expectedSig.length ||
    providedSig.toString('base64url') !== providedSigB64 ||
    !timingSafeEqual(providedSig, expectedSig)
  ) {
    return { ok: false, reason: 'bad' }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'))
  } catch {
    return { ok: false, reason: 'bad' }
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    typeof (parsed as BrochureTokenPayload).requestId !== 'string' ||
    typeof (parsed as BrochureTokenPayload).slug !== 'string' ||
    typeof (parsed as BrochureTokenPayload).expiresAt !== 'number'
  ) {
    return { ok: false, reason: 'bad' }
  }

  const payload = parsed as BrochureTokenPayload
  if (!payload.requestId || !payload.slug) {
    return { ok: false, reason: 'bad' }
  }

  if (payload.slug !== expectedSlug) {
    return { ok: false, reason: 'slug' }
  }

  if (payload.expiresAt < now) {
    return { ok: false, reason: 'expired' }
  }

  return { ok: true, payload }
}
