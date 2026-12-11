import { createHash } from 'node:crypto'

export const RATE_LIMIT_MAX = 5
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000

export function extractClientIp(headers: Pick<Headers, 'get'>): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) {
      return first
    }
  }

  const realIp = headers.get('x-real-ip')?.trim()
  if (realIp) {
    return realIp
  }

  return 'unknown'
}

export function hashIp(ip: string, secret: string): string {
  return createHash('sha256').update(`${ip}${secret}`).digest('hex')
}

export function isOverLimit(count: number): boolean {
  return count >= RATE_LIMIT_MAX
}

export function rateLimitWindowStart(now = Date.now()): string {
  return new Date(now - RATE_LIMIT_WINDOW_MS).toISOString()
}
