const BRACKET_ONLY_LINE_RE = /^\[[^\]]*\]$/

/**
 * Rejects text where any line is solely a bracketed starter hint such as
 * `[CONFIRM DEMO FORMAT]` or `[Session title]` (FR-PB-8). Inline brackets
 * within a sentence (e.g. `See it [live]`) are allowed.
 */
export function validateNoBracketHint(
  value: unknown,
  options?: { required?: boolean },
): true | string {
  // A custom validate replaces Payload's built-in one, so `required` must be checked here.
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    return options?.required ? 'This field is required.' : true
  }

  if (typeof value !== 'string') {
    return 'Text must be a string'
  }

  const lines = value.split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.length > 0 && BRACKET_ONLY_LINE_RE.test(trimmed)) {
      return 'Remove bracketed placeholder lines like [hint] before publishing'
    }
  }

  return true
}

export const noBracketHint = validateNoBracketHint
