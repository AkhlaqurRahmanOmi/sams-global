/** `?src=` campaign tag for a trial request (spec 18, CT-8, CL-3): short, plain characters only. */
export function cleanSource(raw: string | string[] | null | undefined): string | null {
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? ''
  return /^[\w.-]{1,64}$/.test(value) ? value : null
}
