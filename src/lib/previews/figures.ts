import type { PayClaim, PreviewFigure } from './types'

/**
 * SAMS Pay figures are counted from the rows, never stored (spec 15, prototype `S.payFigures`):
 * "Claims checked" is the total, then one figure per distinct status (case-insensitive),
 * in the order each status first appears, labelled as first written.
 */
export function payFigures(claims: Pick<PayClaim, 'status'>[]): PreviewFigure[] {
  const order: string[] = []
  const counts = new Map<string, number>()

  for (const claim of claims) {
    const label = String(claim.status ?? '').trim() || 'No status'
    const key = label.toLowerCase()
    if (!counts.has(key)) {
      counts.set(key, 0)
      order.push(label)
    }
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  return [
    { value: String(claims.length), label: 'Claims checked' },
    ...order.map((label) => ({ value: String(counts.get(label.toLowerCase()) ?? 0), label })),
  ]
}
