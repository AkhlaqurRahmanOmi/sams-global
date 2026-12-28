import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const CALCULATOR_SESSION_COOKIE = 'sams_calc_session'
export const CALCULATOR_SESSION_TTL_MS = 2 * 60 * 60 * 1000

export type CalculatorSession = {
  name: string
  email: string
  institution: string
  jobTitle: string
  emailVerified: boolean
  verifiedAt: string
  isDemo?: boolean
  exp: number
}

function sessionSecret(secret?: string): string {
  return (secret ?? process.env.PAYLOAD_SECRET ?? 'dev-calculator-session-secret').trim() || 'dev-calculator-session-secret'
}

export function hashVerificationCode(code: string, email: string, secret?: string): string {
  return createHash('sha256')
    .update(`${email.trim().toLowerCase()}:${code.trim()}:${sessionSecret(secret)}`)
    .digest('hex')
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false
  try {
    return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))
  } catch {
    return false
  }
}

export function signCalculatorSession(session: CalculatorSession, secret?: string): string {
  const payload = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url')
  const sig = createHmac('sha256', sessionSecret(secret)).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifyCalculatorSession(
  token: string | null | undefined,
  options: { now?: number; secret?: string } = {},
): CalculatorSession | null {
  if (!token || typeof token !== 'string') return null
  const dot = token.indexOf('.')
  if (dot <= 0) return null
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  if (!payload || !sig) return null

  const expectedSig = createHmac('sha256', sessionSecret(options.secret))
    .update(payload)
    .digest('base64url')

  const sigBuf = Buffer.from(sig, 'utf8')
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as CalculatorSession
    if (
      !parsed ||
      typeof parsed.email !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= (options.now ?? Date.now())
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function readCookieValue(cookieHeader: string | null | undefined, name: string): string | null {
  if (!cookieHeader) return null
  const parts = cookieHeader.split(';')
  for (const part of parts) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    const key = part.slice(0, eq).trim()
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(eq + 1).trim())
      } catch {
        return part.slice(eq + 1).trim()
      }
    }
  }
  return null
}

export function buildCalculatorSessionCookie(token: string, isProd = process.env.NODE_ENV === 'production'): string {
  const attrs = [
    `${CALCULATOR_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(CALCULATOR_SESSION_TTL_MS / 1000)}`,
  ]
  if (isProd) attrs.push('Secure')
  return attrs.join('; ')
}
