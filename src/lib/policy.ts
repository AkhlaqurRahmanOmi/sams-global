import { validateHref } from '@/payload/fields/href'

export type PolicySegment =
  | {
      kind: 'break'
    }
  | {
      kind: 'text'
      text: string
      bold: boolean
      italic: boolean
      href: string | null
    }

export type PolicyHeadingKind = 'part' | 'sec' | 'sub'

export type PolicyBlock =
  | {
      kind: PolicyHeadingKind
      id: string
      segments: PolicySegment[]
    }
  | {
      kind: 'p'
      id: string
      segments: PolicySegment[]
    }
  | {
      kind: 'ul'
      id: string
      items: Array<{ segments: PolicySegment[] }>
    }
  | {
      kind: 'ol'
      id: string
      items: Array<{ segments: PolicySegment[] }>
    }

export interface PolicyTocItem {
  id: string
  text: string
}

export interface ParsedPolicy {
  title: string
  blocks: PolicyBlock[]
  toc: PolicyTocItem[]
}

const INLINE_TOKEN_RE =
  /<(\/?)(strong|em|br)(?:\s*\/?)>|<a\b([^>]*)>|<\/a>|&nbsp;|[^<&]+|[<&]/gi
const HREF_ATTR_RE = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractSafeHref(attrs: string): string | null {
  const match = HREF_ATTR_RE.exec(attrs)
  if (!match) {
    return null
  }
  const raw = (match[1] ?? match[2] ?? '').trim()
  return validateHref(raw, { required: true }) === true ? raw : null
}

/**
 * Tokenises inline policy HTML (`<strong>`, `<em>`, `<br>`, `<a>`, `&nbsp;`)
 * into React-safe segments without dangerouslySetInnerHTML.
 */
export function parseInline(html: string): PolicySegment[] {
  const out: PolicySegment[] = []
  let boldCount = 0
  let italicCount = 0
  let activeHref: string | null = null

  const pushText = (text: string) => {
    if (!text) return
    const bold = boldCount > 0
    const italic = italicCount > 0
    const last = out[out.length - 1]
    if (
      last &&
      last.kind === 'text' &&
      last.bold === bold &&
      last.italic === italic &&
      last.href === activeHref
    ) {
      last.text += text
      return
    }
    out.push({
      kind: 'text',
      text,
      bold,
      italic,
      href: activeHref,
    })
  }

  INLINE_TOKEN_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = INLINE_TOKEN_RE.exec(html)) !== null) {
    const full = match[0]
    const closingSlash = match[1]
    const tag = match[2]?.toLowerCase()
    const anchorAttrs = match[3]

    if (tag === 'br') {
      out.push({ kind: 'break' })
      continue
    }
    if (tag === 'strong') {
      boldCount = closingSlash ? Math.max(0, boldCount - 1) : boldCount + 1
      continue
    }
    if (tag === 'em') {
      italicCount = closingSlash ? Math.max(0, italicCount - 1) : italicCount + 1
      continue
    }
    if (anchorAttrs !== undefined) {
      activeHref = extractSafeHref(anchorAttrs)
      continue
    }
    if (full.toLowerCase() === '</a>') {
      activeHref = null
      continue
    }
    pushText(full === '&nbsp;' ? '\u00A0' : full)
  }

  return out
}

function isWhollyBoldParagraph(html: string): boolean {
  if (!/^<strong>/.test(html) || !/<\/strong>$/.test(html)) {
    return false
  }
  const strippedOuter = html.replace(/^(<strong>)+|(<\/strong>)+$/g, '')
  if (plainText(strippedOuter).length === 0) {
    return false
  }
  return !/<\/strong>[^<]*\S[^<]*<strong>/.test(html)
}

/**
 * Parses a verbatim `TAG|html` policy document into structured headings,
 * paragraphs, grouped lists, and table-of-contents entries.
 */
export function parsePolicy(raw: string): ParsedPolicy {
  const lines = raw
    .split('\n')
    .map((line) => {
      const sep = line.indexOf('|')
      if (sep === -1) {
        return { tag: 'P', list: '' as const, html: line }
      }
      const rawTag = line.slice(0, sep)
      const listMatch = rawTag.match(/^LI\[(UL|OL)/)
      return {
        tag: listMatch ? 'LI' : rawTag,
        list: (listMatch ? listMatch[1].toLowerCase() : '') as '' | 'ul' | 'ol',
        html: line.slice(sep + 1),
      }
    })
    .filter((entry) => plainText(entry.html) !== '')

  let title = ''
  let start = 0
  if (lines[0] && /^H[1-6]$/.test(lines[0].tag)) {
    title = plainText(lines[0].html)
    start = 1
  }

  const blocks: PolicyBlock[] = []
  const toc: PolicyTocItem[] = []
  let index = 0

  for (const entry of lines.slice(start)) {
    index += 1
    const id = `section-${index}`
    const text = plainText(entry.html)

    if (entry.tag === 'LI' && (entry.list === 'ul' || entry.list === 'ol')) {
      const last = blocks[blocks.length - 1]
      if (last && last.kind === entry.list) {
        last.items.push({ segments: parseInline(entry.html) })
      } else {
        blocks.push({
          kind: entry.list,
          id,
          items: [{ segments: parseInline(entry.html) }],
        })
      }
      continue
    }

    let kind: PolicyHeadingKind | 'p' = 'p'
    if (entry.tag === 'H2' || entry.tag === 'H3') {
      kind = 'part'
    } else if (/^H[4-6]$/.test(entry.tag)) {
      kind = 'sec'
    } else if (entry.tag === 'P' && isWhollyBoldParagraph(entry.html)) {
      kind = /^\d+\.\d+/.test(text) ? 'sub' : 'sec'
    }

    blocks.push({
      kind,
      id,
      segments: parseInline(entry.html),
    })

    if (kind === 'part' || kind === 'sec') {
      toc.push({ id, text })
    }
  }

  return { title, blocks, toc }
}
