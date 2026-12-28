export const DEFAULT_BLOCKED_DOMAINS: readonly string[] = [
  // Common webmail / personal domains
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.uk',
  'yahoo.in',
  'hotmail.com',
  'hotmail.co.uk',
  'outlook.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'gmx.com',
  'gmx.net',
  'mail.com',
  'yandex.com',
  'yandex.ru',
  'qq.com',
  '163.com',
  '126.com',
  'btinternet.com',
  'sky.com',
  'virginmedia.com',
  // Common disposable / temporary domains
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'tempmail.com',
  'throwawaymail.com',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
  'temp-mail.org',
  'fakeinbox.com',
]

export function normalizeDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[*@.]+/, '')
    .replace(/\.+$/, '')
}

export function parseBlockedDomains(raw: string | readonly string[] | null | undefined): string[] {
  if (!raw) return [...DEFAULT_BLOCKED_DOMAINS]
  const items = Array.isArray(raw) ? raw : String(raw).split(/[\n,]+/)
  const out = new Set<string>()
  for (const item of items) {
    const clean = normalizeDomain(String(item))
    if (clean && clean.includes('.')) out.add(clean)
  }
  return Array.from(out)
}

export function extractEmailDomain(email: string): string {
  const at = email.lastIndexOf('@')
  if (at === -1) return ''
  return email
    .slice(at + 1)
    .trim()
    .toLowerCase()
    .replace(/\.+$/, '')
}

/**
 * Returns `true` if the email's domain matches any entry in `blockedDomains` exactly OR as
 * a subdomain (e.g. `mail.gmail.com` or `sub.mailinator.com`, Q-AD-4).
 */
export function isBlockedEmailDomain(
  email: string,
  blockedDomains: readonly string[] = DEFAULT_BLOCKED_DOMAINS,
): boolean {
  const host = extractEmailDomain(email)
  if (!host) return true
  for (const rawBlocked of blockedDomains) {
    const blocked = normalizeDomain(rawBlocked)
    if (!blocked) continue
    if (host === blocked || host.endsWith(`.${blocked}`)) {
      return true
    }
  }
  return false
}
