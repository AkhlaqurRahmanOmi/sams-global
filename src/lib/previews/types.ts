/** Homepage product previews (spec 15, FR-ST-9): sample data, never Website statistics. */

export const PREVIEW_KEYS = ['pay', 'manage', 'planner', 'crm'] as const
export type PreviewKey = (typeof PREVIEW_KEYS)[number]

/** Rotation order, as the prototype: institution products together, CRM (agencies) last. */
export const PREVIEW_ORDER: readonly PreviewKey[] = PREVIEW_KEYS

export const PREVIEW_NAMES: Record<PreviewKey, string> = {
  pay: 'SAMS Pay',
  manage: 'SAMS Manage',
  planner: 'SAMS Planner',
  crm: 'SAMS CRM',
}

export const PREVIEW_MAX_ROWS = 5
export const PREVIEW_MAX_FIGURES = 3
export const PREVIEW_FINAL_STEP = 7

export interface PreviewFigure {
  value: string
  label: string
}

export interface HomepageProductIntro {
  heading: string
  introduction: string
  example: string
}

export interface PreviewCommon {
  homepageIntro?: HomepageProductIntro
  title: string
  text: string
  linkLabel: string
  /** Product page route, e.g. `/products/sams-pay/`. */
  href: string
}

export interface PayClaim {
  claimId: string
  studentRef: string
  amount: string
  status: string
}

export interface CrmStudent {
  name: string
  course: string
  stage: string
}

export interface PlannerActivity {
  date: string
  activity: string
  type: string
  cost: string
}

export interface ManageAgency {
  name: string
  region: string
  contract: string
  review: string
}

export interface PayPreview extends PreviewCommon {
  claims: PayClaim[]
}

export interface CrmPreview extends PreviewCommon {
  figures: PreviewFigure[]
  students: CrmStudent[]
}

export interface PlannerPreview extends PreviewCommon {
  figures: PreviewFigure[]
  trip: { name: string; dates: string; approval: string }
  activities: PlannerActivity[]
}

export interface ManagePreview extends PreviewCommon {
  figures: PreviewFigure[]
  agencies: ManageAgency[]
}

export interface ProductPreviewsData {
  pay: PayPreview
  crm: CrmPreview
  planner: PlannerPreview
  manage: ManagePreview
}
