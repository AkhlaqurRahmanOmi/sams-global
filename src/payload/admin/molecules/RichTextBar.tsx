'use client' // Spec 19 C3: formatting buttons and the inline link panel act on the textarea selection.

import { type RefObject, useState } from 'react'

import { validateHref } from '@/payload/fields/href'

import { Button } from '../atoms/Button'

export type RichTextBarProps = {
  /** Field name for the toolbar label, e.g. "Body" gives "Formatting for Body". */
  label: string
  value: string
  onChange: (next: string) => void
  textareaRef: RefObject<HTMLTextAreaElement | null>
  disabled?: boolean
}

type Sel = { start: number; end: number }

function selection(el: HTMLTextAreaElement | null, value: string): Sel {
  return el ? { start: el.selectionStart, end: el.selectionEnd } : { start: value.length, end: value.length }
}

/** Expands a selection to whole lines, so list buttons work on every selected line. */
function lineRange(value: string, { start, end }: Sel): Sel {
  const from = value.lastIndexOf('\n', start - 1) + 1
  const nl = value.indexOf('\n', end)
  return { start: from, end: nl === -1 ? value.length : nl }
}

const BULLET = /^- /
const NUMBER = /^\d+\.\s+/

/**
 * Toolbar drawn in `Admin-CustomPreviews.dc.html`: B, I, • List, 1. List, Link with an inline
 * "Link address / Apply link / Remove link / Cancel" panel. Edits the stored markdown that
 * `markdownToLexical` turns into Lexical JSON; links pass `validateHref` (FR-PB-12).
 */
export function RichTextBar({ label, value, onChange, textareaRef, disabled = false }: RichTextBarProps) {
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('https://')
  const [linkErr, setLinkErr] = useState('')
  const [linkSel, setLinkSel] = useState<Sel>({ start: 0, end: 0 })

  const wrap = (mark: string) => {
    const sel = selection(textareaRef.current, value)
    const text = value.slice(sel.start, sel.end) || 'text'
    onChange(`${value.slice(0, sel.start)}${mark}${text}${mark}${value.slice(sel.end)}`)
  }

  const list = (kind: 'ul' | 'ol') => {
    const range = lineRange(value, selection(textareaRef.current, value))
    const lines = value.slice(range.start, range.end).split('\n')
    const isOn = lines.every((l) => (kind === 'ul' ? BULLET : NUMBER).test(l))
    const next = lines.map((l, i) => {
      const bare = l.replace(BULLET, '').replace(NUMBER, '')
      if (isOn) return bare
      return kind === 'ul' ? `- ${bare}` : `${i + 1}. ${bare}`
    })
    onChange(`${value.slice(0, range.start)}${next.join('\n')}${value.slice(range.end)}`)
  }

  const openLink = () => {
    const sel = selection(textareaRef.current, value)
    setLinkSel(sel)
    const existing = /^\[[^\]]*\]\(([^)\s]+)\)$/.exec(value.slice(sel.start, sel.end))
    setLinkUrl(existing?.[1] ?? 'https://')
    setLinkErr('')
    setLinkOpen(true)
  }

  const applyLink = () => {
    const url = linkUrl.trim()
    const check = validateHref(url, { required: true })
    if (check !== true) {
      setLinkErr(check)
      return
    }
    const raw = value.slice(linkSel.start, linkSel.end)
    const text = /^\[([^\]]*)\]\([^)]*\)$/.exec(raw)?.[1] ?? (raw || url)
    onChange(`${value.slice(0, linkSel.start)}[${text}](${url})${value.slice(linkSel.end)}`)
    setLinkOpen(false)
  }

  const removeLink = () => {
    const raw = value.slice(linkSel.start, linkSel.end)
    const text = /^\[([^\]]*)\]\([^)]*\)$/.exec(raw)?.[1]
    if (text !== undefined) {
      onChange(`${value.slice(0, linkSel.start)}${text}${value.slice(linkSel.end)}`)
    }
    setLinkOpen(false)
  }

  return (
    <>
      <div className="c-adm-rt__bar" role="toolbar" aria-label={`Formatting for ${label}`}>
        <button type="button" className="c-adm-rt__btn" aria-label="Bold" disabled={disabled} onClick={() => wrap('**')}>
          <b>B</b>
        </button>
        <button type="button" className="c-adm-rt__btn" aria-label="Italic" disabled={disabled} onClick={() => wrap('*')}>
          <i>I</i>
        </button>
        <button type="button" className="c-adm-rt__btn" disabled={disabled} onClick={() => list('ul')}>
          • List
        </button>
        <button type="button" className="c-adm-rt__btn" disabled={disabled} onClick={() => list('ol')}>
          1. List
        </button>
        <button
          type="button"
          className="c-adm-rt__btn"
          aria-expanded={linkOpen}
          disabled={disabled}
          onClick={openLink}
        >
          Link
        </button>
      </div>
      {linkOpen ? (
        <div className="c-adm-rt__link">
          <label className="c-adm-rt__link-field">
            <span>Link address</span>
            <input
              type="url"
              className="c-adm-rt__link-input"
              value={linkUrl}
              placeholder="https://"
              aria-invalid={linkErr ? true : undefined}
              onChange={(e) => setLinkUrl(e.target.value)}
            />
          </label>
          <Button size="sm" variant="secondary" onClick={applyLink}>
            Apply link
          </Button>
          <Button size="sm" variant="quiet" onClick={removeLink}>
            Remove link
          </Button>
          <Button size="sm" variant="quiet" onClick={() => setLinkOpen(false)}>
            Cancel
          </Button>
          {linkErr ? (
            <span className="c-adm-rt__err" role="alert">
              {linkErr}
            </span>
          ) : null}
        </div>
      ) : null}
    </>
  )
}
