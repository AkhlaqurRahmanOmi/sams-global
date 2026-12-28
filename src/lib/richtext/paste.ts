import { validateHref } from '@/payload/fields/href'

/**
 * Pure rich-text helpers (spec 19, FR-PB-10, FR-PB-11, FR-PB-12):
 * - validates every custom link URL inside a Lexical document against `validateHref`;
 * - converts pasted Word/Google Docs HTML or plain text with bullets into clean markdown/text,
 *   preserving paragraphs, line breaks, bold, italics, lists, subheadings, and links while
 *   discarding inline styles, fonts, and colours.
 */

type LexicalNode = {
  type?: string
  url?: string
  fields?: { linkType?: string; url?: string }
  children?: LexicalNode[]
}

export function collectLexicalUrls(root: unknown): string[] {
  const urls: string[] = []
  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as LexicalNode
    if (n.type === 'link' || n.type === 'autolink') {
      const linkType = n.fields?.linkType ?? 'custom'
      const url = n.fields?.url ?? n.url
      if (linkType === 'custom' && typeof url === 'string' && url.length > 0) {
        urls.push(url)
      }
    }
    if (Array.isArray(n.children)) {
      for (const child of n.children) visit(child)
    }
  }
  if (root && typeof root === 'object' && 'root' in root) {
    visit((root as { root: unknown }).root)
  } else {
    visit(root)
  }
  return urls
}

export function validateLexicalLinks(value: unknown): true | string {
  if (value === null || value === undefined) return true
  for (const url of collectLexicalUrls(value)) {
    const check = validateHref(url)
    if (check !== true) {
      return `Invalid link "${url}": ${check}`
    }
  }
  return true
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

function stripAttrsExceptHref(tag: string, rawAttrs: string): string {
  if (tag !== 'a') return ''
  const match = rawAttrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
  const href = match ? (match[1] ?? match[2] ?? match[3] ?? '').trim() : ''
  if (!href || validateHref(href) !== true) return ''
  return href
}

function cleanInlineHtmlToMarkdown(html: string): string {
  let out = html
    .replace(/<(script|style|meta|link|xml|o:p)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>/gi, '\n')

  // Convert links cleanly, dropping disallowed hrefs while keeping link text.
  out = out.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_m, attrs: string, inner: string) => {
    const text = cleanInlineHtmlToMarkdown(inner).trim()
    if (!text) return ''
    const href = stripAttrsExceptHref('a', attrs)
    return href ? `[${text}](${href})` : text
  })

  // Google Docs wraps bold/italic in <span style="font-weight:700"> / <span style="font-style:italic">
  out = out.replace(/<span\b([^>]*)>([\s\S]*?)<\/span>/gi, (_m, attrs: string, inner: string) => {
    const bold = /font-weight\s*:\s*(?:bold|[6-9]00)/i.test(attrs)
    const italic = /font-style\s*:\s*italic/i.test(attrs)
    let text = cleanInlineHtmlToMarkdown(inner)
    if (!text.trim()) return text
    if (bold) text = `**${text}**`
    if (italic) text = `*${text}*`
    return text
  })

  out = out.replace(/<(?:b|strong)\b[^>]*>([\s\S]*?)<\/(?:b|strong)>/gi, (_m, inner: string) => {
    const t = cleanInlineHtmlToMarkdown(inner)
    return t.trim() ? `**${t}**` : t
  })

  out = out.replace(/<(?:i|em)\b[^>]*>([\s\S]*?)<\/(?:i|em)>/gi, (_m, inner: string) => {
    const t = cleanInlineHtmlToMarkdown(inner)
    return t.trim() ? `*${t}*` : t
  })

  out = out.replace(/<[^>]+>/g, '')
  out = decodeEntities(out)
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n')
}

/**
 * FR-PB-10: Converts pasted Word / Google Docs HTML to clean markdown/text, preserving
 * paragraphs, line breaks, bold, italics, lists, subheadings, and safe links while discarding
 * inline styles, fonts, and colours.
 */
export function convertPastedHtml(html: string): string {
  const cleaned = html
    .replace(/<(head|style|script|xml)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')

  const blocks: string[] = []
  const blockRe = /<(h[1-6]|p|ul|ol|div|blockquote)\b([^>]*)>([\s\S]*?)<\/\1>/gi
  let lastIdx = 0
  let match: RegExpExecArray | null

  while ((match = blockRe.exec(cleaned)) !== null) {
    const gap = cleanInlineHtmlToMarkdown(cleaned.slice(lastIdx, match.index)).trim()
    if (gap) blocks.push(gap)
    lastIdx = match.index + match[0].length

    const tag = match[1].toLowerCase()
    const attrs = match[2]
    const inner = match[3]

    if (tag === 'ul' || tag === 'ol') {
      const items: string[] = []
      const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi
      let li: RegExpExecArray | null
      let idx = 1
      while ((li = liRe.exec(inner)) !== null) {
        const text = cleanInlineHtmlToMarkdown(li[1]).replace(/\s*\n\s*/g, ' ').trim()
        if (text) {
          items.push(tag === 'ol' ? `${idx++}. ${text}` : `- ${text}`)
        }
      }
      if (items.length) blocks.push(items.join('\n'))
      continue
    }

    // Word uses <p class="MsoListParagraph..."> with a bullet character (·, •, o, -)
    if (tag === 'p' && /MsoListParagraph/i.test(attrs)) {
      const text = cleanInlineHtmlToMarkdown(inner)
        .replace(/^\s*(?:[•·◦▪‣⁃-]|\d+[.)])\s*/, '')
        .trim()
      if (text) {
        const prev = blocks.at(-1)
        if (prev && /^- /m.test(prev) && !/\n\n/.test(prev)) {
          blocks[blocks.length - 1] = `${prev}\n- ${text}`
        } else {
          blocks.push(`- ${text}`)
        }
      }
      continue
    }

    if (/^h[1-6]$/.test(tag)) {
      const text = cleanInlineHtmlToMarkdown(inner).replace(/\s*\n\s*/g, ' ').trim()
      if (text) blocks.push(`### ${text}`)
      continue
    }

    const text = cleanInlineHtmlToMarkdown(inner).trim()
    if (text) blocks.push(text)
  }

  const tail = cleanInlineHtmlToMarkdown(cleaned.slice(lastIdx)).trim()
  if (tail) blocks.push(tail)

  if (!blocks.length) {
    return cleanInlineHtmlToMarkdown(cleaned).trim()
  }
  return blocks.join('\n\n')
}

const BULLET_LINE_RE = /^\s*(?:[•·◦▪‣⁃*]|-)\s+(.+)$/

/**
 * FR-PB-11: Preserves line breaks and normalises Unicode bullet characters (`•`, `·`, `*`, etc.)
 * into clean `- ` list items.
 */
export function convertPastedPlainText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => {
      const m = line.match(BULLET_LINE_RE)
      return m ? `- ${m[1].trim()}` : line.trimEnd()
    })
    .join('\n')
    .trim()
}

type FullLexicalNode = {
  type?: string
  text?: string
  format?: number | string
  listType?: 'bullet' | 'number'
  tag?: string
  fields?: { linkType?: string; url?: string; newTab?: boolean }
  children?: FullLexicalNode[]
}

function serializeInlineNodes(nodes: readonly FullLexicalNode[] | undefined): string {
  if (!nodes) return ''
  return nodes
    .map((node) => {
      if (node.type === 'linebreak') return '\n'
      if (node.type === 'link' || node.type === 'autolink') {
        const inner = serializeInlineNodes(node.children)
        const url = node.fields?.url ?? ''
        return url ? `[${inner || url}](${url})` : inner
      }
      if (node.type === 'text') {
        const raw = node.text ?? ''
        const fmt = typeof node.format === 'number' ? node.format : 0
        if ((fmt & 1) && (fmt & 2)) return `***${raw}***`
        if (fmt & 1) return `**${raw}**`
        if (fmt & 2) return `*${raw}*`
        return raw
      }
      return serializeInlineNodes(node.children)
    })
    .join('')
}

/** Extracts editable markdown/plain text from Payload Lexical JSON (paragraphs, lists, bold, italic, links). */
export function lexicalToMarkdown(doc: unknown): string {
  if (!doc || typeof doc !== 'object') return ''
  const root = 'root' in doc ? (doc as { root?: FullLexicalNode }).root : (doc as FullLexicalNode)
  const blocks = root?.children ?? []
  const out: string[] = []
  for (const block of blocks) {
    if (block.type === 'list') {
      const numbered = block.listType === 'number'
      const lines = (block.children ?? []).map((li, i) => {
        const text = serializeInlineNodes(li.children).trim()
        return numbered ? `${i + 1}. ${text}` : `- ${text}`
      })
      if (lines.length) out.push(lines.join('\n'))
      continue
    }
    const text = serializeInlineNodes(block.children).trim()
    if (text) out.push(text)
  }
  return out.join('\n\n')
}

function parseInlineMarkdown(line: string): FullLexicalNode[] {
  const nodes: FullLexicalNode[] = []
  const tokenRe = /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g
  let last = 0
  let match: RegExpExecArray | null
  const pushText = (t: string, format = 0) => {
    if (!t) return
    nodes.push({ type: 'text', text: t, format, detail: 0, mode: 'normal', style: '', version: 1 } as FullLexicalNode)
  }

  while ((match = tokenRe.exec(line)) !== null) {
    if (match.index > last) pushText(line.slice(last, match.index))
    if (match[2] !== undefined && match[3] !== undefined) {
      nodes.push({
        type: 'link',
        fields: { linkType: 'custom', url: match[3], newTab: match[3].startsWith('https://') },
        children: [{ type: 'text', text: match[2], format: 0, detail: 0, mode: 'normal', style: '', version: 1 } as FullLexicalNode],
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 3,
      } as FullLexicalNode)
    } else if (match[4] !== undefined) {
      pushText(match[4], 1)
    } else if (match[5] !== undefined) {
      pushText(match[5], 2)
    }
    last = tokenRe.lastIndex
  }
  if (last < line.length) pushText(line.slice(last))
  if (nodes.length === 0) pushText('')
  return nodes
}

/** Converts markdown/plain text (paragraphs, `- ` / `1. ` lists, bold, italic, links) into Payload Lexical JSON. */
export function markdownToLexical(text: string): { root: Record<string, unknown> } | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  const chunks = trimmed.split(/\n{2,}/)
  const children: Record<string, unknown>[] = []

  for (const chunk of chunks) {
    const lines = chunk.split('\n').filter((l) => l.trim().length > 0)
    if (!lines.length) continue
    if (lines.every((l) => /^- /.test(l.trim()))) {
      children.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: lines.map((l, idx) => ({
          type: 'listitem',
          value: idx + 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          children: parseInlineMarkdown(l.trim().slice(2)),
        })),
      })
    } else if (lines.every((l) => /^\d+\.\s+/.test(l.trim()))) {
      children.push({
        type: 'list',
        listType: 'number',
        tag: 'ol',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: lines.map((l, idx) => ({
          type: 'listitem',
          value: idx + 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          children: parseInlineMarkdown(l.trim().replace(/^\d+\.\s+/, '')),
        })),
      })
    } else {
      const paraChildren: FullLexicalNode[] = []
      lines.forEach((l, i) => {
        if (i > 0) paraChildren.push({ type: 'linebreak', version: 1 } as FullLexicalNode)
        paraChildren.push(...parseInlineMarkdown(l))
      })
      children.push({
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        version: 1,
        children: paraChildren,
      })
    }
  }

  return {
    root: {
      type: 'root',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children,
    },
  }
}
