export const SCENE_KEYS = [
  'manage-records',
  'planner-trip',
  'pay-match',
  'crm-capture',
  'crm-followups',
  'crm-applications',
] as const

export type SceneKey = (typeof SCENE_KEYS)[number]

export const SCENE_OPTIONS: Array<{ label: string; value: SceneKey }> = [
  { label: 'SAMS Manage — Agency records & contract review', value: 'manage-records' },
  { label: 'SAMS Planner — Recruitment trip & budget', value: 'planner-trip' },
  { label: 'SAMS Pay — Commission claims & enrolments', value: 'pay-match' },
  { label: 'SAMS CRM — Capture enquiries', value: 'crm-capture' },
  { label: 'SAMS CRM — Keep follow-ups on track', value: 'crm-followups' },
  { label: 'SAMS CRM — See where applications stand', value: 'crm-applications' },
]
