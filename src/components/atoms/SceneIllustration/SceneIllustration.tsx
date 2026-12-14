import type { SceneKey } from '@/lib/audience'

import './SceneIllustration.css'

export interface SceneIllustrationProps {
  scene: SceneKey
  className?: string
}

function ManageRecordsScene({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="Illustration: three fictional agency records in SAMS Manage, one with a contract review due on 14 March."
      className={classes}
      role="img"
      viewBox="0 0 360 150"
    >
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="114"
        rx="10"
        width="214"
        x="20"
        y="18"
      />
      <g className="c-scene__ink c-scene__label-strong">
        <text x="34" y="42">
          Brightpath Education
        </text>
        <text x="34" y="76">
          Northstar Advisers
        </text>
        <text x="34" y="110">
          Atlas Study Abroad
        </text>
      </g>
      <g className="c-scene__muted c-scene__label-xs">
        <text x="34" y="55">
          Contract current
        </text>
        <text x="34" y="89">
          Review due 14 Mar
        </text>
        <text x="34" y="123">
          Documents complete
        </text>
      </g>
      <path className="c-scene__hairline" d="M30 62h194M30 96h194" />
      <circle className="c-scene__ok" cx="214" cy="46" r="6" />
      <circle className="c-scene__main" cx="214" cy="80" r="6" />
      <circle className="c-scene__ok" cx="214" cy="114" r="6" />
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="90"
        rx="10"
        width="92"
        x="250"
        y="30"
      />
      <rect className="c-scene__main" height="22" rx="10" width="92" x="250" y="30" />
      <rect className="c-scene__main" height="10" width="92" x="250" y="42" />
      <text className="c-scene__on c-scene__label-xs-bold" textAnchor="middle" x="296" y="45">
        March
      </text>
      <text className="c-scene__main c-scene__stat" textAnchor="middle" x="296" y="90">
        14
      </text>
      <text className="c-scene__muted c-scene__label-xs-bold" textAnchor="middle" x="296" y="110">
        Contract review
      </text>
    </svg>
  )
}

function PlannerTripScene({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="Illustration: a fictional recruitment trip to Lagos and Accra in SAMS Planner, £6,400 of a £7,500 budget, submitted for approval."
      className={classes}
      role="img"
      viewBox="0 0 360 150"
    >
      <path
        className="c-scene__main-stroke"
        d="M42 104 C 80 36, 130 36, 160 84"
        strokeDasharray="1 8"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <g transform="translate(30 76)">
        <path
          className="c-scene__main"
          d="M12 0a12 12 0 0 1 12 12c0 9-12 22-12 22S0 21 0 12A12 12 0 0 1 12 0z"
        />
        <circle className="c-scene__on" cx="12" cy="12" r="4.5" />
      </g>
      <g transform="translate(148 56)">
        <path
          className="c-scene__main"
          d="M12 0a12 12 0 0 1 12 12c0 9-12 22-12 22S0 21 0 12A12 12 0 0 1 12 0z"
        />
        <circle className="c-scene__on" cx="12" cy="12" r="4.5" />
      </g>
      <g className="c-scene__muted c-scene__label-xs-bold">
        <text textAnchor="middle" x="42" y="128">
          Lagos
        </text>
        <text textAnchor="middle" x="160" y="110">
          Accra
        </text>
      </g>
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="112"
        rx="10"
        width="146"
        x="196"
        y="20"
      />
      <text className="c-scene__muted c-scene__label-xs-bold" x="210" y="42">
        Trip budget
      </text>
      <text className="c-scene__ink c-scene__budget-val" x="210" y="62">
        £6,400
      </text>
      <text className="c-scene__muted c-scene__label-xs" x="210" y="76">
        of £7,500 planned
      </text>
      <rect className="c-scene__tint" height="7" rx="3.5" width="118" x="210" y="83" />
      <rect className="c-scene__main" height="7" rx="3.5" width="100" x="210" y="83" />
      <rect
        className="c-scene__tint c-scene__main-stroke"
        height="24"
        rx="12"
        width="118"
        x="210"
        y="98"
      />
      <text className="c-scene__text c-scene__label-xs-bold" textAnchor="middle" x="269" y="114">
        Sent for approval
      </text>
    </svg>
  )
}

function PayMatchScene({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="Illustration: fictional commission claims in SAMS Pay matched to enrolment records, with one exception to review before payment is approved."
      className={classes}
      role="img"
      viewBox="0 0 360 150"
    >
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="106"
        rx="10"
        width="92"
        x="20"
        y="22"
      />
      <text className="c-scene__muted c-scene__label-xs-bold" textAnchor="middle" x="66" y="42">
        Claims
      </text>
      <g className="c-scene__tint">
        <rect height="16" rx="5" width="68" x="32" y="52" />
        <rect height="16" rx="5" width="68" x="32" y="76" />
        <rect height="16" rx="5" width="68" x="32" y="100" />
      </g>
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="106"
        rx="10"
        width="92"
        x="248"
        y="22"
      />
      <text className="c-scene__muted c-scene__label-xs-bold" textAnchor="middle" x="294" y="42">
        Enrolments
      </text>
      <g className="c-scene__tint">
        <rect height="16" rx="5" width="68" x="260" y="52" />
        <rect height="16" rx="5" width="68" x="260" y="76" />
        <rect height="16" rx="5" width="68" x="260" y="100" />
      </g>
      <path className="c-scene__main-stroke" d="M104 60h152M104 84h152" strokeWidth="2" />
      <path
        className="c-scene__alert-stroke"
        d="M104 108h62M194 108h62"
        strokeDasharray="3 4"
        strokeWidth="2"
      />
      <g transform="translate(180 60)">
        <circle className="c-scene__main" r="10" />
        <path
          className="c-scene__on-stroke"
          d="M-4.5 0l3 3 6-6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.2"
        />
      </g>
      <g transform="translate(180 84)">
        <circle className="c-scene__main" r="10" />
        <path
          className="c-scene__on-stroke"
          d="M-4.5 0l3 3 6-6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.2"
        />
      </g>
      <g transform="translate(180 108)">
        <circle className="c-scene__paper c-scene__alert-stroke" r="11" strokeWidth="2" />
        <text className="c-scene__alert c-scene__bang" textAnchor="middle" y="4.5">
          !
        </text>
      </g>
      <text className="c-scene__alert c-scene__label-xs-bold" textAnchor="middle" x="180" y="142">
        1 exception to review
      </text>
    </svg>
  )
}

function CrmCaptureScene({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="Illustration: new enquiries from a web form, email and an event arrive in one SAMS CRM inbox."
      className={classes}
      role="img"
      viewBox="0 0 360 140"
    >
      <g className="c-scene__muted c-scene__label-xs-bold">
        <rect
          className="c-scene__paper c-scene__line-stroke"
          height="26"
          rx="13"
          width="96"
          x="22"
          y="20"
        />
        <text textAnchor="middle" x="70" y="37">
          Web form
        </text>
        <rect
          className="c-scene__paper c-scene__line-stroke"
          height="26"
          rx="13"
          width="96"
          x="22"
          y="57"
        />
        <text textAnchor="middle" x="70" y="74">
          Email
        </text>
        <rect
          className="c-scene__paper c-scene__line-stroke"
          height="26"
          rx="13"
          width="96"
          x="22"
          y="94"
        />
        <text textAnchor="middle" x="70" y="111">
          Event
        </text>
      </g>
      <path
        className="c-scene__main-stroke"
        d="M124 33 C 160 33, 170 70, 200 70M124 70h76M124 107 C 160 107, 170 70, 200 70"
        strokeLinecap="round"
        strokeWidth="2.2"
      />
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="92"
        rx="10"
        width="134"
        x="206"
        y="24"
      />
      <text className="c-scene__muted c-scene__label-xs-bold" x="220" y="45">
        New enquiries
      </text>
      <text className="c-scene__ink c-scene__stat" x="220" y="80">
        3
      </text>
      <rect className="c-scene__line" height="8" rx="4" width="66" x="260" y="60" />
      <rect className="c-scene__line" height="8" rx="4" width="50" x="260" y="76" />
      <rect className="c-scene__line" height="8" rx="4" width="58" x="260" y="92" />
    </svg>
  )
}

function CrmFollowupsScene({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="Illustration: a SAMS CRM follow-up list with a call due today and two tasks done."
      className={classes}
      role="img"
      viewBox="0 0 360 140"
    >
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="104"
        rx="10"
        width="316"
        x="22"
        y="18"
      />
      <g transform="translate(40 44)">
        <circle className="c-scene__main" r="9" />
        <path
          className="c-scene__on-stroke"
          d="M0-4v4l3 2"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </g>
      <text className="c-scene__ink c-scene__label-strong" x="58" y="48">
        Call Amara to shortlist universities
      </text>
      <rect
        className="c-scene__tint c-scene__main-stroke"
        height="20"
        rx="10"
        width="62"
        x="262"
        y="34"
      />
      <text className="c-scene__text c-scene__label-xs-bold" textAnchor="middle" x="293" y="48">
        Due today
      </text>
      <path className="c-scene__hairline" d="M36 64h288M36 94h288" />
      <g transform="translate(40 79)">
        <circle className="c-scene__ok" r="9" />
        <path
          className="c-scene__white-stroke"
          d="M-4 0l3 3 5-5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </g>
      <text className="c-scene__muted c-scene__label-sm" x="58" y="83">
        Send programme guide
      </text>
      <g transform="translate(40 108)">
        <circle className="c-scene__ok" r="9" />
        <path
          className="c-scene__white-stroke"
          d="M-4 0l3 3 5-5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </g>
      <text className="c-scene__muted c-scene__label-sm" x="58" y="112">
        Book first consultation
      </text>
    </svg>
  )
}

function CrmApplicationsScene({ classes }: { classes: string }) {
  return (
    <svg
      aria-label="Illustration: two applications in SAMS CRM, one submitted and one with a conditional offer."
      className={classes}
      role="img"
      viewBox="0 0 360 140"
    >
      <rect
        className="c-scene__paper c-scene__line-stroke"
        height="104"
        rx="10"
        width="316"
        x="22"
        y="18"
      />
      <text className="c-scene__ink c-scene__label-strong" x="38" y="46">
        University of Sample
      </text>
      <text className="c-scene__ink c-scene__label-strong" x="38" y="92">
        Example City University
      </text>
      <g className="c-scene__line">
        <rect height="8" rx="4" width="280" x="38" y="56" />
        <rect height="8" rx="4" width="280" x="38" y="102" />
      </g>
      <rect className="c-scene__main" height="8" rx="4" width="140" x="38" y="56" />
      <rect className="c-scene__main" height="8" rx="4" width="224" x="38" y="102" />
      <text className="c-scene__text c-scene__label-xs-bold" textAnchor="end" x="318" y="46">
        Submitted
      </text>
      <text className="c-scene__text c-scene__label-xs-bold" textAnchor="end" x="318" y="92">
        Conditional offer
      </text>
    </svg>
  )
}

export function SceneIllustration({ scene, className }: SceneIllustrationProps) {
  const classes = ['c-scene', className].filter(Boolean).join(' ')

  if (scene === 'manage-records') {
    return <ManageRecordsScene classes={classes} />
  }
  if (scene === 'planner-trip') {
    return <PlannerTripScene classes={classes} />
  }
  if (scene === 'pay-match') {
    return <PayMatchScene classes={classes} />
  }
  if (scene === 'crm-capture') {
    return <CrmCaptureScene classes={classes} />
  }
  if (scene === 'crm-followups') {
    return <CrmFollowupsScene classes={classes} />
  }
  return <CrmApplicationsScene classes={classes} />
}
