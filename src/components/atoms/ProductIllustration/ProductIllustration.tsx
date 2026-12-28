import './ProductIllustration.css'

export type ProductIllustrationKey = 'pay' | 'manage' | 'planner' | 'crm'

const ILLUSTRATION_KEYS: readonly string[] = ['pay', 'manage', 'planner', 'crm']

/** Products added later in the CMS have no drawing. */
export function hasProductIllustration(key: string): key is ProductIllustrationKey {
  return ILLUSTRATION_KEYS.includes(key)
}

export interface ProductIllustrationProps {
  /** Inside a narrow card: Manage keeps its phone layout, CRM keeps it below --bp-lg. */
  compact?: boolean
  productKey: string
  className?: string
}

function PayIllustration({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="SAMS Pay: an agent's claim is matched to enrolment data, then approved and paid."
      className={classes}
      role="img"
      viewBox="0 0 460 170"
    >
      <rect className="c-illus__frame" height="168" rx="16" width="458" x="1" y="1" />
      <g transform="translate(26 34)">
        <rect className="c-illus__tint" height="96" rx="10" width="78" />
        <rect className="c-illus__main" height="7" rx="3.5" width="54" x="12" y="16" />
        <rect className="c-illus__line-fill" height="6" rx="3" width="40" x="12" y="32" />
        <rect className="c-illus__line-fill" height="6" rx="3" width="48" x="12" y="46" />
        <text className="c-illus__pay-amount" textAnchor="middle" x="39" y="80">
          £1,250
        </text>
      </g>
      <text className="c-illus__svg-label" textAnchor="middle" x="65" y="152">
        Agent claim
      </text>
      <path
        className="c-illus__dash"
        d="M118 82h40"
        strokeDasharray="2 6"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <path
        className="c-illus__dash"
        d="M154 76l7 6-7 6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <g transform="translate(174 34)">
        <rect className="c-illus__tint" height="96" rx="10" width="112" />
        <rect className="c-illus__paper" height="50" rx="6" width="38" x="12" y="14" />
        <rect className="c-illus__paper" height="50" rx="6" width="38" x="62" y="14" />
        <rect className="c-illus__main" height="5" rx="2.5" width="24" x="19" y="24" />
        <rect className="c-illus__main" height="5" rx="2.5" width="24" x="69" y="24" />
        <rect className="c-illus__line-fill" height="4" rx="2" width="18" x="19" y="36" />
        <rect className="c-illus__line-fill" height="4" rx="2" width="18" x="69" y="36" />
        <circle className="c-illus__ok" cx="56" cy="78" r="11" />
        <path
          className="c-illus__ok-stroke"
          d="M50.5 78l4 4 7-8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.4"
        />
      </g>
      <text className="c-illus__svg-label" textAnchor="middle" x="230" y="152">
        Matched to enrolment
      </text>
      <path
        className="c-illus__dash"
        d="M300 82h40"
        strokeDasharray="2 6"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <path
        className="c-illus__dash"
        d="M336 76l7 6-7 6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <g transform="translate(356 40)">
        <circle className="c-illus__main" cx="40" cy="40" r="40" />
        <text className="c-illus__pay-pound" textAnchor="middle" x="40" y="51">
          £
        </text>
      </g>
      <text className="c-illus__svg-label" textAnchor="middle" x="396" y="152">
        Approved and paid
      </text>
    </svg>
  )
}

function PlannerIllustration({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="SAMS Planner: an aeroplane on the route from Lagos to Accra, with a recruitment fair, agency meetings, flights and a budget awaiting approval."
      className={classes}
      role="img"
      viewBox="0 0 460 170"
    >
      <rect className="c-illus__frame" height="168" rx="16" width="458" x="1" y="1" />
      <path
        className="c-illus__dash"
        d="M58 118 C 120 30, 190 30, 236 92"
        strokeDasharray="1 9"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <g transform="translate(44 88)">
        <path
          className="c-illus__main"
          d="M14 0a14 14 0 0 1 14 14c0 11-14 26-14 26S0 25 0 14A14 14 0 0 1 14 0z"
        />
        <circle className="c-illus__on" cx="14" cy="14" r="5.5" />
      </g>
      <g transform="translate(222 62)">
        <path
          className="c-illus__main"
          d="M14 0a14 14 0 0 1 14 14c0 11-14 26-14 26S0 25 0 14A14 14 0 0 1 14 0z"
        />
        <circle className="c-illus__on" cx="14" cy="14" r="5.5" />
      </g>
      <text className="c-illus__svg-label" textAnchor="middle" x="58" y="150">
        Lagos
      </text>
      <text className="c-illus__svg-label" textAnchor="middle" x="236" y="124">
        Accra
      </text>
      <g transform="translate(153 49) rotate(84)">
        <circle className="c-illus__white" r="17" />
        <g transform="scale(1.35) translate(-12 -12)">
          <path
            className="c-illus__deep-ink"
            d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"
          />
        </g>
      </g>
      <g transform="translate(290 22)">
        <rect className="c-illus__tint" height="126" rx="12" width="146" />
        <rect className="c-illus__main" height="30" rx="12" width="146" />
        <rect className="c-illus__main" height="12" width="146" y="18" />
        <text className="c-illus__planner-title" x="14" y="20">
          Trip plan
        </text>
        <g>
          <circle className="c-illus__main" cx="20" cy="48" r="4" />
          <text className="c-illus__planner-item" x="32" y="52">
            Recruitment fair
          </text>
          <circle className="c-illus__main" cx="20" cy="70" r="4" />
          <text className="c-illus__planner-item" x="32" y="74">
            3 agency meetings
          </text>
          <circle className="c-illus__main" cx="20" cy="92" r="4" />
          <text className="c-illus__planner-item" x="32" y="96">
            Flights and hotel
          </text>
        </g>
        <rect className="c-illus__white" height="14" rx="7" width="118" x="14" y="104" />
        <text className="c-illus__planner-badge" textAnchor="middle" x="73" y="114.5">
          Awaiting approval
        </text>
      </g>
    </svg>
  )
}

function PersonAvatarSvg({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
      <circle className="c-illus__on" cx="12" cy="8.5" r="4.5" />
      <path className="c-illus__on" d="M3.5 21c1.5-5.5 15.5-5.5 17 0z" />
    </svg>
  )
}

function CrmIllustration({ classes }: { classes: string }) {
  return (
    <div
      aria-label="SAMS CRM: one student, Amara O., moves from enquiry to application, offer and enrolment, then arrives at the institution."
      className={`${classes} c-illus--box c-illus--crm`}
      role="img"
    >
      <div className="c-illus__who">
        <span className="c-illus__avatar">
          <PersonAvatarSvg className="c-illus__avatar-svg" />
        </span>
        <span>
          <b className="c-illus__who-name">Amara O.</b>
          <span className="c-illus__who-course">MSc Data Science</span>
        </span>
      </div>
      <ol className="c-illus__steps">
        <li className="c-illus__step">
          <span className="c-illus__dot">
            <svg aria-hidden="true" className="c-illus__step-svg" viewBox="0 0 24 24">
              <path
                className="c-illus__on-stroke"
                d="M4 7h16v10H4z M4 7l8 6 8-6"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </span>
          Enquiry
        </li>
        <li className="c-illus__step">
          <span className="c-illus__dot">
            <svg aria-hidden="true" className="c-illus__step-svg" viewBox="0 0 24 24">
              <path
                className="c-illus__on-stroke"
                d="M7 3.5h7l4 4v13H7z"
                strokeLinejoin="round"
                strokeWidth="2"
              />
              <path
                className="c-illus__on-stroke"
                d="M10 12h5M10 16h5"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          Application
        </li>
        <li className="c-illus__step">
          <span className="c-illus__dot">
            <svg aria-hidden="true" className="c-illus__step-svg" viewBox="0 0 24 24">
              <path
                className="c-illus__on-stroke"
                d="M6 12.5l4 4 8-9"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.6"
              />
            </svg>
          </span>
          Offer
        </li>
        <li className="c-illus__step">
          <span className="c-illus__dot">
            <svg aria-hidden="true" className="c-illus__step-svg" viewBox="0 0 24 24">
              <path className="c-illus__on" d="M12 5l10 4.5-10 4.5L2 9.5z" />
              <path
                className="c-illus__on-stroke"
                d="M6.5 12v4c3 2.6 8 2.6 11 0v-4"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          </span>
          Enrolled
        </li>
        <li className="c-illus__step">
          <span className="c-illus__dot c-illus__dot--uni">
            <svg aria-hidden="true" className="c-illus__step-svg" viewBox="0 0 24 24">
              <path className="c-illus__white" d="M3 9.5L12 4l9 5.5z" />
              <path
                className="c-illus__white-stroke"
                d="M5 11v7M9.5 11v7M14.5 11v7M19 11v7M3 20h18"
                strokeLinecap="round"
                strokeWidth="2.2"
              />
            </svg>
            <span className="c-illus__avatar c-illus__avatar--badge">
              <PersonAvatarSvg className="c-illus__avatar-svg" />
            </span>
          </span>
          Arrives at the institution
        </li>
      </ol>
    </div>
  )
}

function ManageIllustration({ classes }: { classes: string }) {
  return (
    <div
      aria-label="SAMS Manage: Sample University at the centre of four agencies. Brightpath and Kite are active, Northstar has a review due and Harbour has a renewal due."
      className={`${classes} c-illus--box c-illus--manage`}
      role="img"
    >
      <div className="c-illus__net">
        <svg
          aria-hidden="true"
          className="c-illus__lines"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <g className="c-illus__net-stroke" strokeWidth="2">
            <path d="M50 45L20 25" vectorEffect="non-scaling-stroke" />
            <path d="M50 45L20 75" vectorEffect="non-scaling-stroke" />
            <path d="M50 45L80 25" vectorEffect="non-scaling-stroke" />
            <path d="M50 45L80 75" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        <div className="c-illus__agency c-illus__agency--tl c-illus__agency--ok">
          <b className="c-illus__agency-name">
            <i className="c-illus__agency-dot c-illus__agency-dot--ok" />
            Brightpath
          </b>
          <span className="c-illus__badge c-illus__badge--ok">Active</span>
        </div>
        <div className="c-illus__agency c-illus__agency--bl c-illus__agency--review">
          <b className="c-illus__agency-name">
            <i className="c-illus__agency-dot c-illus__agency-dot--review" />
            Northstar
          </b>
          <span className="c-illus__badge c-illus__badge--review">Review due</span>
        </div>
        <div className="c-illus__uni">
          <div className="c-illus__uni-circle">
            <svg aria-hidden="true" className="c-illus__uni-svg" viewBox="0 0 24 24">
              <path className="c-illus__on" d="M3 9.5L12 4l9 5.5z" />
              <path
                className="c-illus__on-stroke"
                d="M5 11v7M9.5 11v7M14.5 11v7M19 11v7M3 20h18"
                strokeLinecap="round"
                strokeWidth="2.2"
              />
            </svg>
          </div>
          Sample University
        </div>
        <div className="c-illus__agency c-illus__agency--tr c-illus__agency--ok">
          <b className="c-illus__agency-name">
            <i className="c-illus__agency-dot c-illus__agency-dot--ok" />
            Kite
          </b>
          <span className="c-illus__badge c-illus__badge--ok">Active</span>
        </div>
        <div className="c-illus__agency c-illus__agency--br c-illus__agency--alert">
          <b className="c-illus__agency-name">
            <i className="c-illus__agency-dot c-illus__agency-dot--alert" />
            Harbour
          </b>
          <span className="c-illus__badge c-illus__badge--alert">Renewal due</span>
        </div>
      </div>
    </div>
  )
}

export function ProductIllustration({ productKey, compact = false, className }: ProductIllustrationProps) {
  const classes = ['c-illus', compact ? 'c-illus--compact' : '', className].filter(Boolean).join(' ')

  if (productKey === 'crm') {
    return <CrmIllustration classes={classes} />
  }

  if (productKey === 'planner') {
    return <PlannerIllustration classes={classes} />
  }

  if (productKey === 'manage') {
    return <ManageIllustration classes={classes} />
  }

  return <PayIllustration classes={classes} />
}
