import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * Upgrade guard (spec 16, R12): every Payload variable and class that src/styles/admin.css relies on
 * must still exist in Payload's shipped CSS. When Payload renames them (v4), this fails and names them.
 */
const ADMIN_CSS = readFileSync(path.resolve('src/styles/admin.css'), 'utf8')
const PAYLOAD_CSS = [
  'node_modules/@payloadcms/next/dist/prod/styles.css',
  'node_modules/@payloadcms/ui/dist/styles.css',
]
  .map((f) => readFileSync(path.resolve(f), 'utf8'))
  .join('\n')

const PAYLOAD_VAR = /--(?:theme-[a-z0-9-]+|color-(?:base|success)-\d+|font-body|style-radius-[a-z]+)\b/g

export function payloadVarsIn(css: string): string[] {
  return [...new Set(css.match(PAYLOAD_VAR) ?? [])].sort()
}

export function missingVars(vars: string[], payloadCss: string): string[] {
  return vars.filter((v) => !new RegExp(`${v}\\s*:`).test(payloadCss) && !payloadCss.includes(`var(${v})`))
}

function classList(css: string): string[] {
  const block = css.match(/## Payload classes targeted[^\n]*\n([\s\S]*?)\*\//)?.[1] ?? ''
  return block
    .replace(/^\s*\*\s?/gm, '')
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

describe('admin theme upgrade guard', () => {
  it('maps only Payload variables that still exist', () => {
    const vars = payloadVarsIn(ADMIN_CSS)
    expect(vars.length).toBeGreaterThan(40)
    const missing = missingVars(vars, PAYLOAD_CSS)
    expect(
      missing,
      `Payload renamed its admin variables: remap them in src/styles/admin.css → ${missing.join(', ')}`,
    ).toEqual([])
  })

  it('targets only Payload classes that still exist', () => {
    const classes = classList(ADMIN_CSS)
    expect(classes.length).toBeGreaterThan(20)
    const missing = classes.filter((c) => !new RegExp(`\\.${c}(?![\\w-])`).test(PAYLOAD_CSS))
    expect(
      missing,
      `Payload renamed classes used in src/styles/admin.css → ${missing.join(', ')}`,
    ).toEqual([])
  })

  it('catches a renamed variable (self-check)', () => {
    expect(missingVars(['--theme-does-not-exist'], PAYLOAD_CSS)).toEqual(['--theme-does-not-exist'])
  })
})
