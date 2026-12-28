/**
 * Badge tone for the free-text statuses in the product previews (prototype `S.statusTone`).
 * Familiar labels keep their colours; anything unrecognised is neutral. Whole words, case-insensitive.
 */
export type PreviewTone = 'alert' | 'ok' | 'review' | 'info' | 'neutral'

const RULES: Array<[PreviewTone, string[]]> = [
  ['alert', ['dispute', 'disputed', 'rejected', 'declined', 'failed']],
  [
    'ok',
    [
      'matched',
      'active',
      'up to date',
      'offer received',
      'enrolled',
      'approved',
      'paid',
      'complete',
      'completed',
      'verified',
    ],
  ],
  [
    'review',
    [
      'review',
      'for review',
      'in review',
      'renewal due',
      'review due',
      'due',
      'awaiting approval',
      'awaiting',
      'expired',
      'overdue',
      'on hold',
      'query',
    ],
  ],
  ['info', ['application in progress', 'in progress', 'event', 'meetings', 'travel']],
]

export function statusTone(text: string | null | undefined): PreviewTone {
  const normal = ` ${String(text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `

  for (const [tone, words] of RULES) {
    if (words.some((word) => normal.includes(` ${word} `))) {
      return tone
    }
  }
  return 'neutral'
}
