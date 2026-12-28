'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { COUNTRIES, formatCurrencyAmount } from '@/lib/calculator/currencies'
import { parseBlockedDomains } from '@/lib/calculator/email-domain'
import { type CalculatorSettingsData, type StaffCostRange } from '@/lib/calculator/formulas'
import {
  defaultCalculatorSettings,
  isUsingDefaultCalculatorSettings,
} from '@/lib/calculator/settings'

import { Button } from '../atoms/Button'
import { Pill } from '../atoms/Pill'
import { ConfirmDialog } from '../ConfirmDialog/ConfirmDialog'
import { DataTable, type DataTableColumn, type DataTableRow } from '../molecules/DataTable'
import { EmptyState } from '../molecules/EmptyState'
import { FieldCard } from '../molecules/FieldCard'

export type CalculatorEnquiryRow = {
  id: string
  createdAt: string
  name: string
  email: string
  emailVerified: boolean
  verifiedAt: string
  institution: string
  jobTitle: string
  country: string
  currency: string
  newStudents: number
  agentPct: number
  additionalClaims: number
  minutesPerClaim: number
  hourlyCost: number | null
  estimatedAnnualClaims: number
  staffTimeReleasedHours: number
  equivalentStaffCost: number | null
  askedFor: string
  benchmarkRatePct: number
}

export type CalculatorEnquiriesClientProps = {
  enquiries: readonly CalculatorEnquiryRow[]
  initialSettings: CalculatorSettingsData
  canViewEnquiries: boolean
  canExportEnquiries: boolean
  canManageSettings: boolean
  readOnlyViewAs: boolean
}

const ENQUIRY_COLUMNS: readonly DataTableColumn[] = [
  { key: 'when', label: 'Date and time' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Work email' },
  { key: 'verified', label: 'Email verified' },
  { key: 'verifiedAt', label: 'Verified on' },
  { key: 'institution', label: 'Institution' },
  { key: 'jobTitle', label: 'Job title' },
  { key: 'country', label: 'Country' },
  { key: 'currency', label: 'Currency' },
  { key: 'inputs', label: 'Calculator inputs' },
  { key: 'claims', label: 'Estimated annual claims' },
  { key: 'hours', label: 'Hours released' },
  { key: 'cost', label: 'Equivalent staff cost' },
  { key: 'askedFor', label: 'Asked for' },
  { key: 'benchmark', label: 'Benchmark' },
]

function formatShortDate(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function CalculatorEnquiriesClient({
  enquiries,
  initialSettings,
  canViewEnquiries,
  canExportEnquiries,
  canManageSettings,
  readOnlyViewAs,
}: CalculatorEnquiriesClientProps) {
  const router = useRouter()

  const [countryFilter, setCountryFilter] = useState('')
  const [institutionFilter, setInstitutionFilter] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const [settings, setSettings] = useState<CalculatorSettingsData>(initialSettings)
  const [domainsText, setDomainsText] = useState(initialSettings.blockedDomains.join('\n'))
  const [saving, setSaving] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const settingsDisabled = !canManageSettings || readOnlyViewAs || saving

  const filtered = enquiries.filter((row) => {
    if (countryFilter && row.country !== countryFilter) return false
    if (
      institutionFilter.trim() &&
      !row.institution.toLowerCase().includes(institutionFilter.trim().toLowerCase())
    ) {
      return false
    }
    if (fromDate && row.createdAt < `${fromDate}T00:00:00`) return false
    if (toDate && row.createdAt > `${toDate}T23:59:59.999Z`) return false
    return true
  })

  const exportParams = new URLSearchParams()
  if (countryFilter) exportParams.set('country', countryFilter)
  if (institutionFilter.trim()) exportParams.set('institution', institutionFilter.trim())
  if (fromDate) exportParams.set('from', fromDate)
  if (toDate) exportParams.set('to', toDate)
  const exportHref = `/api/calculator-enquiries/export${exportParams.toString() ? `?${exportParams.toString()}` : ''}`

  const tableRows: DataTableRow[] = filtered.map((row) => ({
    key: row.id,
    cells: {
      when: formatShortDate(row.createdAt),
      name: <strong>{row.name}</strong>,
      email: row.email,
      verified: (
        <Pill tone={row.emailVerified ? 'published' : 'pending'}>
          {row.emailVerified ? 'Verified' : 'No'}
        </Pill>
      ),
      verifiedAt: formatShortDate(row.verifiedAt),
      institution: row.institution,
      jobTitle: row.jobTitle,
      country: row.country,
      currency: row.currency,
      inputs: `${row.newStudents.toLocaleString('en-GB')} students · ${row.agentPct}% · +${row.additionalClaims} · ${row.minutesPerClaim}m · ${row.hourlyCost !== null ? row.hourlyCost : 'n/a'}`,
      claims: row.estimatedAnnualClaims.toLocaleString('en-GB'),
      hours: `${row.staffTimeReleasedHours.toLocaleString('en-GB')} h`,
      cost:
        row.equivalentStaffCost !== null
          ? formatCurrencyAmount(row.equivalentStaffCost, row.currency)
          : '—',
      askedFor:
        row.askedFor === 'business-case' ? (
          <Pill tone="info">Business case</Pill>
        ) : row.askedFor === 'demo' ? (
          <Pill tone="published">Demo</Pill>
        ) : (
          '—'
        ),
      benchmark: `${row.benchmarkRatePct}%`,
    },
  }))

  const normalizedForCompare: CalculatorSettingsData = {
    ...settings,
    blockedDomains: parseBlockedDomains(domainsText),
  }
  const usingDefaults = isUsingDefaultCalculatorSettings(normalizedForCompare)

  const setNum = (key: keyof CalculatorSettingsData, val: string) => {
    const parsed = Number(val)
    if (!Number.isFinite(parsed)) return
    setSettings((prev) => ({ ...prev, [key]: parsed }))
  }

  const updateRange = (idx: number, patch: Partial<StaffCostRange>) => {
    setSettings((prev) => ({
      ...prev,
      staffCostRanges: prev.staffCostRanges.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }))
  }

  const saveSettings = async () => {
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const res = await fetch('/api/globals/calculator-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...settings,
          blockedDomains: domainsText,
        }),
      })
      const json = (await res.json().catch(() => ({}))) as {
        message?: string
        errors?: { message?: string }[]
      }
      if (!res.ok) {
        setError(json.errors?.[0]?.message ?? json.message ?? 'Could not save settings.')
        return
      }
      setFlash('Calculator settings saved.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const resetToDefaults = async () => {
    setError(null)
    setFlash(null)
    setSaving(true)
    try {
      const res = await fetch('/api/calculator-settings/reset', {
        method: 'POST',
      })
      if (!res.ok) {
        setError('Could not reset settings to defaults.')
        return
      }
      const def = defaultCalculatorSettings()
      setSettings(def)
      setDomainsText(def.blockedDomains.join('\n'))
      setFlash('Reset to default calculator settings.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {flash ? (
        <p className="c-adm-calc__flash" role="status">
          {flash}
        </p>
      ) : null}
      {error ? (
        <p className="c-adm-calc__error" role="alert">
          {error}
        </p>
      ) : null}

      <FieldCard
        title="Qualified enquiries"
        description="Calculator enquiries (verified email addresses only)"
      >
        {!canViewEnquiries ? (
          <p className="c-adm-calc__help">
            Viewing calculator enquiries requires permission, set by an administrator in Users
            &amp; access.
          </p>
        ) : (
          <>
            <div className="c-adm-calc__filters">
              <div className="c-adm-calc__field">
                <label className="c-adm-calc__label" htmlFor="ce-country">
                  Country
                </label>
                <select
                  id="ce-country"
                  className="c-adm-calc__select"
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                >
                  <option value="">All countries</option>
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="c-adm-calc__field">
                <label className="c-adm-calc__label" htmlFor="ce-inst">
                  Institution
                </label>
                <input
                  id="ce-inst"
                  type="search"
                  className="c-adm-calc__input"
                  placeholder="Filter by university name"
                  value={institutionFilter}
                  onChange={(e) => setInstitutionFilter(e.target.value)}
                />
              </div>
              <div className="c-adm-calc__field">
                <label className="c-adm-calc__label" htmlFor="ce-from">
                  From
                </label>
                <input
                  id="ce-from"
                  type="date"
                  className="c-adm-calc__input"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div className="c-adm-calc__field">
                <label className="c-adm-calc__label" htmlFor="ce-to">
                  To
                </label>
                <input
                  id="ce-to"
                  type="date"
                  className="c-adm-calc__input"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
              <div className="c-adm-calc__row-btns">
                {countryFilter || institutionFilter || fromDate || toDate ? (
                  <Button
                    size="sm"
                    variant="quiet"
                    onClick={() => {
                      setCountryFilter('')
                      setInstitutionFilter('')
                      setFromDate('')
                      setToDate('')
                    }}
                  >
                    Clear
                  </Button>
                ) : null}
                {canExportEnquiries ? (
                  <Button variant="secondary" href={exportHref} external>
                    Export CSV
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="c-adm-calc__table-wrap">
              <DataTable
                caption="Calculator enquiries (verified email addresses only)"
                columns={ENQUIRY_COLUMNS}
                rows={tableRows}
                empty={
                  <EmptyState
                    title="No calculator enquiries yet."
                    text="Verified visitors who complete the SAMS Pay calculator appear here."
                  />
                }
              />
            </div>
          </>
        )}
      </FieldCard>

      <FieldCard
        title="Calculator settings"
        description="Benchmark figures, assumptions, visitor starting values, per-currency cost ranges, and blocked email domains."
      >
        <div className="c-adm-calc__actions">
          {usingDefaults ? (
            <Pill tone="published">Using the default settings.</Pill>
          ) : (
            <Pill tone="info">Customised settings active</Pill>
          )}
          <div className="c-adm-calc__row-btns">
            {canManageSettings && !readOnlyViewAs ? (
              <>
                <Button
                  variant="secondary"
                  disabled={settingsDisabled || usingDefaults}
                  onClick={() => setConfirmReset(true)}
                >
                  Reset to defaults
                </Button>
                <Button variant="primary" disabled={settingsDisabled} onClick={saveSettings}>
                  {saving ? 'Saving…' : 'Save settings'}
                </Button>
              </>
            ) : null}
          </div>
        </div>

        <h3 className="c-adm-calc__subhead">Instant verification benchmark</h3>
        <div className="c-adm-calc__settings-grid">
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-rate">
              Benchmark rate (%)
            </label>
            <input
              id="cs-rate"
              type="number"
              step="0.1"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.benchmarkRatePct}
              onChange={(e) => setNum('benchmarkRatePct', e.target.value)}
            />
            <p className="c-adm-calc__help">Share of claims instantly verified (default 78.6%).</p>
          </div>
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-lifetime">
              Lifetime claims
            </label>
            <input
              id="cs-lifetime"
              type="number"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.lifetimeClaims}
              onChange={(e) => setNum('lifetimeClaims', e.target.value)}
            />
            <p className="c-adm-calc__help">Total SAMS Pay lifetime claims (default 54,237).</p>
          </div>
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-instant">
              Instantly verified claims
            </label>
            <input
              id="cs-instant"
              type="number"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.instantClaims}
              onChange={(e) => setNum('instantClaims', e.target.value)}
            />
            <p className="c-adm-calc__help">Claims that turned green straight away (default 42,636).</p>
          </div>
        </div>

        <h3 className="c-adm-calc__subhead">Assumptions</h3>
        <div className="c-adm-calc__settings-grid">
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-day">
              Working day hours
            </label>
            <input
              id="cs-day"
              type="number"
              step="0.5"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.workingDayHours}
              onChange={(e) => setNum('workingDayHours', e.target.value)}
            />
            <p className="c-adm-calc__help">Hours per working day (default 7.5).</p>
          </div>
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-ukcost">
              UK staff cost per productive hour (£)
            </label>
            <input
              id="cs-ukcost"
              type="number"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.ukStaffCost}
              onChange={(e) => setNum('ukStaffCost', e.target.value)}
            />
            <p className="c-adm-calc__help">Illustrative UK hourly rate shown for GBP (default £20).</p>
          </div>
        </div>

        <h3 className="c-adm-calc__subhead">Starting values for visitors</h3>
        <div className="c-adm-calc__settings-grid">
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-stu">
              New international students
            </label>
            <input
              id="cs-stu"
              type="number"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.defaultNewStudents}
              onChange={(e) => setNum('defaultNewStudents', e.target.value)}
            />
            <p className="c-adm-calc__help">
              Range: {settings.minNewStudents.toLocaleString('en-GB')}–
              {settings.maxNewStudents.toLocaleString('en-GB')}
            </p>
          </div>
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-pct">
              Agent-recruited (%)
            </label>
            <input
              id="cs-pct"
              type="number"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.defaultAgentPct}
              onChange={(e) => setNum('defaultAgentPct', e.target.value)}
            />
            <p className="c-adm-calc__help">
              Range: {settings.minAgentPct}%–{settings.maxAgentPct}%
            </p>
          </div>
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-addl">
              Additional annual claims
            </label>
            <input
              id="cs-addl"
              type="number"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.defaultAdditionalClaims}
              onChange={(e) => setNum('defaultAdditionalClaims', e.target.value)}
            />
            <p className="c-adm-calc__help">
              Range: {settings.minAdditionalClaims}–
              {settings.maxAdditionalClaims.toLocaleString('en-GB')}
            </p>
          </div>
          <div className="c-adm-calc__field">
            <label className="c-adm-calc__label" htmlFor="cs-min">
              Minutes to verify a claim
            </label>
            <input
              id="cs-min"
              type="number"
              className="c-adm-calc__input"
              disabled={settingsDisabled}
              value={settings.defaultMinutesPerClaim}
              onChange={(e) => setNum('defaultMinutesPerClaim', e.target.value)}
            />
            <p className="c-adm-calc__help">
              Range: {settings.minMinutesPerClaim}–{settings.maxMinutesPerClaim} min
            </p>
          </div>
        </div>

        <h3 className="c-adm-calc__subhead">Staff cost slider ranges</h3>
        {settings.staffCostRanges.map((row, idx) => (
          <div key={`${row.currency}-${idx}`} className="c-adm-calc__range-row">
            <div className="c-adm-calc__field">
              <label className="c-adm-calc__label" htmlFor={`sr-cur-${idx}`}>
                Currency
              </label>
              <input
                id={`sr-cur-${idx}`}
                className="c-adm-calc__input"
                disabled={settingsDisabled}
                value={row.currency}
                onChange={(e) => updateRange(idx, { currency: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="c-adm-calc__field">
              <label className="c-adm-calc__label" htmlFor={`sr-min-${idx}`}>
                Min
              </label>
              <input
                id={`sr-min-${idx}`}
                type="number"
                className="c-adm-calc__input"
                disabled={settingsDisabled}
                value={row.min}
                onChange={(e) => updateRange(idx, { min: Number(e.target.value) || 1 })}
              />
            </div>
            <div className="c-adm-calc__field">
              <label className="c-adm-calc__label" htmlFor={`sr-max-${idx}`}>
                Max
              </label>
              <input
                id={`sr-max-${idx}`}
                type="number"
                className="c-adm-calc__input"
                disabled={settingsDisabled}
                value={row.max}
                onChange={(e) => updateRange(idx, { max: Number(e.target.value) || 1000 })}
              />
            </div>
            <div className="c-adm-calc__field">
              <label className="c-adm-calc__label" htmlFor={`sr-ill-${idx}`}>
                Illustration
              </label>
              <input
                id={`sr-ill-${idx}`}
                type="number"
                className="c-adm-calc__input"
                disabled={settingsDisabled}
                value={row.illustration ?? ''}
                onChange={(e) =>
                  updateRange(idx, {
                    illustration: e.target.value === '' ? null : Number(e.target.value) || 0,
                  })
                }
              />
            </div>
            {!settingsDisabled ? (
              <Button
                size="sm"
                variant="quiet"
                onClick={() =>
                  setSettings((prev) => ({
                    ...prev,
                    staffCostRanges: prev.staffCostRanges.filter((_, i) => i !== idx),
                  }))
                }
              >
                Remove
              </Button>
            ) : null}
          </div>
        ))}
        {!settingsDisabled ? (
          <div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  staffCostRanges: [
                    ...prev.staffCostRanges,
                    { currency: 'USD', min: 15, max: 120, illustration: 40 },
                  ],
                }))
              }
            >
              Add currency range
            </Button>
          </div>
        ) : null}

        <div className="c-adm-calc__field">
          <label className="c-adm-calc__label" htmlFor="cs-blocked">
            Blocked personal and disposable domains
          </label>
          <textarea
            id="cs-blocked"
            className="c-adm-calc__textarea"
            rows={5}
            disabled={settingsDisabled}
            value={domainsText}
            onChange={(e) => setDomainsText(e.target.value)}
          />
          <p className="c-adm-calc__help">
            One domain per line. Exact domains and any subdomains are rejected in Step 1.
          </p>
        </div>
      </FieldCard>

      <ConfirmDialog
        open={confirmReset}
        title="Reset calculator settings to defaults?"
        text="This restores all benchmark figures, assumptions, visitor starting values, GBP/INR cost ranges, and the default blocked domains list."
        confirmLabel="Reset to defaults"
        onConfirm={async () => {
          setConfirmReset(false)
          await resetToDefaults()
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  )
}
