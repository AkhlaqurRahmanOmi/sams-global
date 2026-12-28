'use client'

import { useId, useState } from 'react'

import { COUNTRIES, type CountryOption } from '@/lib/calculator/currencies'

export type CountryComboboxProps = {
  value: string
  onSelect: (country: CountryOption) => void
}

export function CountryCombobox({ value, onSelect }: CountryComboboxProps) {
  const inputId = useId()
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const [activeIndex, setActiveIndex] = useState(0)

  const filtered = COUNTRIES.filter((c) => {
    const q = query.trim().toLowerCase()
    if (!q || q === value.toLowerCase()) return true
    return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
  })

  const choose = (country: CountryOption) => {
    setQuery(country.name)
    setOpen(false)
    onSelect(country)
  }

  return (
    <div className="c-calc__field">
      <label className="c-calc__label" htmlFor={inputId}>
        Country
      </label>
      <div className="c-calc__combobox">
        <div className="c-calc__combo-wrap">
          <input
            id={inputId}
            type="text"
            role="combobox"
            className="c-calc__input"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listId}
            placeholder="Type to search, or open the list."
            value={query}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              setTimeout(() => {
                setOpen(false)
                setQuery((prev) => (prev.trim() ? prev : value))
              }, 140)
            }}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
              setActiveIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setOpen(true)
                setActiveIndex((i) => Math.min(filtered.length - 1, i + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setOpen(true)
                setActiveIndex((i) => Math.max(0, i - 1))
              } else if (e.key === 'Enter' && open && filtered[activeIndex]) {
                e.preventDefault()
                choose(filtered[activeIndex])
              } else if (e.key === 'Escape') {
                setOpen(false)
              }
            }}
          />
          <button
            type="button"
            className="c-calc__combo-toggle"
            aria-label={open ? 'Close country list' : 'Open country list'}
            aria-expanded={open}
            onMouseDown={(e) => {
              e.preventDefault()
              setOpen((v) => !v)
            }}
          >
            ▾
          </button>
        </div>
        {open && filtered.length > 0 ? (
          <ul id={listId} role="listbox" className="c-calc__combo-list" aria-label="Countries">
            {filtered.map((country, idx) => (
              <li
                key={country.code}
                role="option"
                aria-selected={country.name === value || idx === activeIndex}
                className="c-calc__combo-opt"
                onMouseDown={(e) => {
                  e.preventDefault()
                  choose(country)
                }}
              >
                {country.name} ({country.currency})
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <p className="c-calc__help">Type to search, or open the list.</p>
    </div>
  )
}
