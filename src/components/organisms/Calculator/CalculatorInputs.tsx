'use client'

import { useId } from 'react'

import { CURRENCIES, getCurrencyInfo, suggestedCurrencyForCountry } from '@/lib/calculator/currencies'
import {
  type CalculatorInputs as CalcInputValues,
  type CalculatorSettingsData,
  resolveCostBounds,
} from '@/lib/calculator/formulas'

import { CountryCombobox } from './CountryCombobox'

export type CalculatorInputsProps = {
  country: string
  currency: string
  currencyChangeNotice: string | null
  inputs: CalcInputValues
  settings: CalculatorSettingsData
  onCountryChange: (countryName: string, nextSuggestedCurrency: string) => void
  onCurrencyChange: (nextCurrency: string) => void
  onInputChange: (patch: Partial<CalcInputValues>) => void
}

export function CalculatorInputs({
  country,
  currency,
  currencyChangeNotice,
  inputs,
  settings,
  onCountryChange,
  onCurrencyChange,
  onInputChange,
}: CalculatorInputsProps) {
  const curId = useId()
  const stuId = useId()
  const pctId = useId()
  const addId = useId()
  const minId = useId()
  const costId = useId()

  const curInfo = getCurrencyInfo(currency)
  const suggestedCode = suggestedCurrencyForCountry(country)
  const costBounds = resolveCostBounds(currency, settings.staffCostRanges)

  return (
    <section className="c-calc__card" aria-labelledby="calc-profile-heading">
      <h2 id="calc-profile-heading" className="c-calc__card-title">
        Your recruitment profile
      </h2>

      <CountryCombobox
        value={country}
        onSelect={(picked) => onCountryChange(picked.name, picked.currency)}
      />

      <div className="c-calc__field">
        <label className="c-calc__label" htmlFor={curId}>
          Currency
        </label>
        <select
          id={curId}
          className="c-calc__select"
          value={currency}
          onChange={(e) => onCurrencyChange(e.target.value)}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} ({c.symbol}) — {c.name}
            </option>
          ))}
        </select>
        <p className="c-calc__help">
          {curInfo.name}. {currency === suggestedCode ? `Suggested for ${country}. ` : ''}You can
          change it.
        </p>
      </div>

      {currencyChangeNotice ? (
        <div className="c-calc__warn-box" role="status">
          {currencyChangeNotice}
        </div>
      ) : null}

      <div className="c-calc__field">
        <label className="c-calc__label" htmlFor={stuId}>
          New international students per year
        </label>
        <div className="c-calc__slider-row">
          <input
            type="range"
            aria-label="New international students per year slider"
            className="c-calc__range"
            min={settings.minNewStudents}
            max={settings.maxNewStudents}
            step={50}
            value={inputs.newStudents}
            onChange={(e) => onInputChange({ newStudents: Number(e.target.value) })}
          />
          <input
            id={stuId}
            type="number"
            className="c-calc__num-input"
            min={settings.minNewStudents}
            max={settings.maxNewStudents}
            value={inputs.newStudents}
            onChange={(e) => onInputChange({ newStudents: Math.max(0, Number(e.target.value) || 0) })}
          />
        </div>
        <p className="c-calc__help">
          New entrants only, not your total international student population (which includes
          continuing students).
        </p>
      </div>

      <div className="c-calc__field">
        <label className="c-calc__label" htmlFor={pctId}>
          Agent-recruited proportion (%)
        </label>
        <div className="c-calc__slider-row">
          <input
            type="range"
            aria-label="Agent-recruited proportion slider"
            className="c-calc__range"
            min={settings.minAgentPct}
            max={settings.maxAgentPct}
            step={1}
            value={inputs.agentPct}
            onChange={(e) => onInputChange({ agentPct: Number(e.target.value) })}
          />
          <span className="c-calc__num-badge">
            <input
              id={pctId}
              type="number"
              className="c-calc__num-input"
              min={settings.minAgentPct}
              max={settings.maxAgentPct}
              value={inputs.agentPct}
              onChange={(e) =>
                onInputChange({
                  agentPct: Math.min(
                    settings.maxAgentPct,
                    Math.max(settings.minAgentPct, Number(e.target.value) || 0),
                  ),
                })
              }
            />
            <span aria-hidden="true">%</span>
          </span>
        </div>
      </div>

      <div className="c-calc__field">
        <label className="c-calc__label" htmlFor={addId}>
          Additional annual commission claims
        </label>
        <input
          id={addId}
          type="number"
          className="c-calc__input"
          min={settings.minAdditionalClaims}
          max={settings.maxAdditionalClaims}
          value={inputs.additionalClaims}
          onChange={(e) =>
            onInputChange({ additionalClaims: Math.max(0, Number(e.target.value) || 0) })
          }
        />
        <p className="c-calc__help">
          For example returning students, pre-sessional courses and other commissionable activity
          not counted above.
        </p>
      </div>

      <div className="c-calc__field">
        <label className="c-calc__label" htmlFor={minId}>
          Manual verification time per claim
        </label>
        <div className="c-calc__slider-row">
          <input
            id={minId}
            type="range"
            className="c-calc__range"
            min={settings.minMinutesPerClaim}
            max={settings.maxMinutesPerClaim}
            step={1}
            value={inputs.minutesPerClaim}
            onChange={(e) => onInputChange({ minutesPerClaim: Number(e.target.value) })}
          />
          <span className="c-calc__num-badge">
            <strong>{inputs.minutesPerClaim} min</strong>
          </span>
        </div>
      </div>

      <div className="c-calc__field">
        <label className="c-calc__label" htmlFor={costId}>
          Staff employment cost per productive hour ({curInfo.code})
        </label>
        <div className="c-calc__slider-row">
          <input
            type="range"
            aria-label="Staff employment cost per productive hour slider"
            className="c-calc__range"
            min={costBounds.min}
            max={costBounds.max}
            step={currency === 'INR' ? 50 : 1}
            value={inputs.hourlyCost ?? costBounds.min}
            onChange={(e) => onInputChange({ hourlyCost: Number(e.target.value) })}
          />
          <span className="c-calc__num-badge">
            <span className="c-calc__currency-prefix">{curInfo.symbol}</span>
            <input
              id={costId}
              type="number"
              className="c-calc__num-input"
              min={costBounds.min}
              max={costBounds.max}
              placeholder="Enter cost"
              value={inputs.hourlyCost ?? ''}
              onChange={(e) => {
                const raw = e.target.value
                onInputChange({ hourlyCost: raw === '' ? null : Math.max(0, Number(raw) || 0) })
              }}
            />
          </span>
        </div>
        <p className="c-calc__help">
          {currency === 'GBP'
            ? `An illustrative employment cost per productive hour in GBP, not the basic salary rate. UK illustration: £${settings.ukStaffCost}.`
            : `An illustrative employment cost per productive hour in ${curInfo.code}, not the basic salary rate. Enter your own local figure.`}
        </p>
      </div>
    </section>
  )
}
