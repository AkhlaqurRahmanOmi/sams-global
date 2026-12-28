/**
 * Conversion hook (spec 18, CL-3; FR-SE-7 pattern). The repo has no GA4 yet: wiring it belongs to the
 * consent work (Q-17). Until then this pushes to `window.dataLayer` only if a consent-gated tag created it,
 * so it is a no-op today and the one place to connect later.
 */
export const CRM_TRIAL_CONVERSION = 'crm_trial_request'

type DataLayerWindow = Window & { dataLayer?: Array<Record<string, unknown>> }

export function trackConversion(event: string, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return
  const w = window as DataLayerWindow
  if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...params })
}
