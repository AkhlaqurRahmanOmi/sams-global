export type EventTextBlock =
  | {
      kind: 'paragraph'
      text: string
    }
  | {
      kind: 'list'
      intro: string | null
      items: string[]
    }

const BULLET_RE = /^\s*[-•]\s+/

/**
 * Splits plain-text event copy on blank lines; paragraphs containing `- ` or `• `
 * lines become bullet lists with any preceding lines kept as the list intro.
 */
export function parseEventText(raw: string | null | undefined): EventTextBlock[] {
  if (!raw || !raw.trim()) {
    return []
  }

  const chunks = raw.split(/\r?\n\s*\r?\n/)
  const blocks: EventTextBlock[] = []

  for (const chunk of chunks) {
    const trimmed = chunk.trim()
    if (!trimmed) continue

    const lines = trimmed.split(/\r?\n/)
    const items = lines
      .filter((line) => BULLET_RE.test(line))
      .map((line) => line.replace(BULLET_RE, '').trim())
      .filter(Boolean)

    if (items.length === 0) {
      blocks.push({
        kind: 'paragraph',
        text: trimmed.replace(/\r?\n/g, ' '),
      })
      continue
    }

    const introText = lines
      .filter((line) => !BULLET_RE.test(line))
      .map((line) => line.trim())
      .filter(Boolean)
      .join(' ')

    blocks.push({
      kind: 'list',
      intro: introText || null,
      items,
    })
  }

  return blocks
}
