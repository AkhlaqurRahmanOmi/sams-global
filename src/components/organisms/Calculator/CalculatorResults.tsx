'use client'

import { formatCurrencyAmount, getCurrencyInfo } from '@/lib/calculator/currencies'
import {
  type CalculatorResults as CalcResultsValues,
  type CalculatorSettingsData,
} from '@/lib/calculator/formulas'

export type CalculatorResultsProps = {
  unlocked: boolean
  currency: string
  results: CalcResultsValues | null
  settings: CalculatorSettingsData
  submittingAction: 'business-case' | 'demo' | null
  onAction: (kind: 'business-case' | 'demo') => void
}

function BenchmarkBox({ settings }: { settings: CalculatorSettingsData }) {
  return (
    <div className="c-calc__bench">
      <p className="c-calc__bench-fig">
        {settings.benchmarkRatePct}% Instant verification benchmark
      </p>
      <p className="c-calc__help">
        {settings.instantClaims.toLocaleString('en-GB')} of{' '}
        {settings.lifetimeClaims.toLocaleString('en-GB')} lifetime SAMS Pay commission claims turned
        green immediately after verification.
      </p>
      <details className="c-calc__disclosure">
        <summary>What this benchmark means</summary>
        <p>
          After agents submit their claims and the commission submission window closes, the
          university uploads its enrolment report and runs verification. A claim is instantly
          verified when it turns green straight away because it matches. The benchmark is not the
          share of claims that are eventually verified or approved. It is set by SAMS Global and
          can&apos;t be changed here. Results vary between institutions.
        </p>
      </details>
    </div>
  )
}

export function CalculatorResults({
  unlocked,
  currency,
  results,
  settings,
  submittingAction,
  onAction,
}: CalculatorResultsProps) {
  const cur = getCurrencyInfo(currency)

  return (
    <div className="c-calc__col">
      <section className="c-calc__card" aria-labelledby="calc-impact-heading">
        <p className="c-calc__eyebrow">STEP 2 · CALCULATOR</p>
        <h2 id="calc-impact-heading" className="c-calc__card-title">
          Your estimated annual impact
        </h2>

        {!unlocked || !results ? (
          <>
            <div className="c-calc__locked">
              <strong>
                Enter your details and confirm your email address to open the calculator. You&apos;ll
                see:
              </strong>
              <ul>
                <li>
                  your estimated annual commission claims and how many SAMS Pay could verify
                  instantly
                </li>
                <li>your current manual verification workload and its cost</li>
                <li>the staff hours and working days that could be released, and their equivalent value</li>
              </ul>
            </div>
            <BenchmarkBox settings={settings} />
          </>
        ) : (
          <>
            <div className="c-calc__tiles">
              <div className="c-calc__tile">
                <p className="c-calc__tile-label">Estimated annual commission claims</p>
                <p className="c-calc__tile-value">
                  {results.estimatedAnnualClaims.toLocaleString('en-GB')}
                </p>
              </div>
              <div className="c-calc__tile">
                <p className="c-calc__tile-label">Potential instant verifications</p>
                <p className="c-calc__tile-value">
                  {results.potentialInstantVerifications.toLocaleString('en-GB')}
                </p>
              </div>
              <div className="c-calc__tile">
                <p className="c-calc__tile-label">
                  Current annual manual verification workload (hours)
                </p>
                <p className="c-calc__tile-value">
                  {results.manualWorkloadHours.toLocaleString('en-GB')} h
                </p>
              </div>
              <div className="c-calc__tile">
                <p className="c-calc__tile-label">Current annual manual verification cost</p>
                <p className="c-calc__tile-value">
                  {results.manualCost !== null
                    ? formatCurrencyAmount(results.manualCost, currency)
                    : 'Enter cost'}
                </p>
              </div>
            </div>

            <div className="c-calc__dark-panel">
              <p className="c-calc__dark-eyebrow">POTENTIAL ANNUAL STAFF CAPACITY RELEASED</p>
              <div className="c-calc__dark-grid">
                <div>
                  <p className="c-calc__dark-caption">Staff time released</p>
                  <p className="c-calc__dark-value">
                    {results.staffTimeReleasedHours.toLocaleString('en-GB')} hours
                  </p>
                </div>
                <div>
                  <p className="c-calc__dark-caption">Equivalent staff cost</p>
                  <p className="c-calc__dark-value">
                    {results.equivalentStaffCost !== null
                      ? formatCurrencyAmount(results.equivalentStaffCost, currency)
                      : 'Enter cost'}
                  </p>
                </div>
              </div>
              <p className="c-calc__dark-caption">
                Approximately {results.workingDaysReleased.toLocaleString('en-GB')} working days of
                staff capacity (a working day is taken as {settings.workingDayHours} hours, for
                illustration).
              </p>
            </div>

            <p className="c-calc__help">
              These illustrative estimates relate to commission verification only. Actual savings
              depend on your institution&apos;s processes. Staff capacity released does not
              necessarily represent cash savings.
            </p>

            <div className="c-calc__actions">
              <button
                type="button"
                className="c-calc__btn-primary"
                disabled={submittingAction !== null}
                onClick={() => onAction('business-case')}
              >
                {submittingAction === 'business-case'
                  ? 'Opening…'
                  : 'Request a personalised business case'}
              </button>
              <button
                type="button"
                className="c-calc__btn-secondary"
                disabled={submittingAction !== null}
                onClick={() => onAction('demo')}
              >
                {submittingAction === 'demo' ? 'Opening…' : 'Book a SAMS Pay demonstration'}
              </button>
            </div>

            <p className="c-calc__help">
              All monetary estimates are shown in {cur.code} ({cur.symbol}). No exchange rates are
              applied. Instant verification benchmark {settings.benchmarkRatePct}%; working day{' '}
              {settings.workingDayHours} hours.
            </p>

            <BenchmarkBox settings={settings} />
          </>
        )}
      </section>

      <section className="c-calc__card" aria-labelledby="calc-extra-heading">
        <h2 id="calc-extra-heading" className="c-calc__card-title">
          The savings don&apos;t stop here
        </h2>
        <p className="c-calc__lead">
          Beyond instant verification, SAMS Pay helps reduce the administrative workload associated
          with claim collection, commission calculations, agent communications, dispute resolution,
          payment preparation and audit reporting.
        </p>
        <p className="c-calc__help">
          <strong>These additional potential savings are not included in your calculated estimate.</strong>
        </p>
      </section>

      <p className="c-calc__footnote">
        Illustrative estimates for commission verification only. Country and currency can be changed;
        enter staff cost in your local currency.
      </p>
    </div>
  )
}
