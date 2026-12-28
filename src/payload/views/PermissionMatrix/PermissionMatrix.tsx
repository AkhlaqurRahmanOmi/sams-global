'use client'
// Client: admin-only form field that edits the permission key list (spec 12-access, Client boundaries).
import { FieldDescription, FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'

import { AREAS, type Area, areaKey, PERMISSIONS } from '@/lib/access/permissions'

import './PermissionMatrix.css'

type Level = 'none' | 'edit' | 'publish'

const LEVELS: { value: Level; label: string }[] = [
  { value: 'none', label: 'No access' },
  { value: 'edit', label: 'Edit and preview' },
  { value: 'publish', label: 'Publish' },
]

const DATA = PERMISSIONS.filter((p) => p.group === 'data')
const ADMIN = PERMISSIONS.filter((p) => p.group === 'admin')

function levelOf(keys: readonly string[], area: Area): Level {
  if (keys.includes(areaKey(area, 'publish'))) return 'publish'
  if (keys.includes(areaKey(area, 'edit'))) return 'edit'
  return 'none'
}

/**
 * Renders the permission registry as the drawn matrix (Admin-Users artboard) and writes the key list.
 * UI only: the server validates keys and every guard re-checks them.
 */
export function PermissionMatrix({ field, path, readOnly }: TextFieldClientProps) {
  const { value, setValue } = useField<string[] | null>({ path })
  const keys = Array.isArray(value) ? value : []
  const disabled = Boolean(readOnly || field.admin?.readOnly)

  const setArea = (area: Area, level: Level) => {
    const rest = keys.filter((k) => k !== areaKey(area, 'edit') && k !== areaKey(area, 'publish'))
    setValue(level === 'none' ? rest : [...rest, areaKey(area, level)])
  }
  const toggle = (key: string, on: boolean) => {
    setValue(on ? [...keys.filter((k) => k !== key), key] : keys.filter((k) => k !== key))
  }

  return (
    <div className="field-type permission-matrix">
      <FieldLabel label={field.label ?? 'Permissions'} path={path} />
      <div className="permission-matrix__scroll">
        <table className="permission-matrix__table">
          <thead>
            <tr>
              <th className="permission-matrix__lead" scope="col">
                Content area
              </th>
              {LEVELS.map((l) => (
                <th key={l.value} scope="col">
                  {l.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AREAS.map((area) => {
              const current = levelOf(keys, area.key)
              return (
                <tr key={area.key}>
                  <th className="permission-matrix__lead" scope="row">
                    <strong className="permission-matrix__area">{area.label}</strong>
                    <span className="permission-matrix__help">{area.help}</span>
                  </th>
                  {LEVELS.map((l) => (
                    <td key={l.value}>
                      <input
                        aria-label={`${area.label}: ${l.label}`}
                        checked={current === l.value}
                        disabled={disabled}
                        name={`${path}-${area.key}`}
                        onChange={() => setArea(area.key, l.value)}
                        type="radio"
                      />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="permission-matrix__help">Publish includes Edit and preview.</p>

      {[
        { title: 'Contact data', items: DATA },
        { title: 'Administration', items: ADMIN },
      ].map((group) => (
        <fieldset className="permission-matrix__group" key={group.title}>
          <legend className="permission-matrix__area">{group.title}</legend>
          {group.items.map((p) => (
            <label className="permission-matrix__check" key={p.key}>
              <input
                checked={keys.includes(p.key)}
                disabled={disabled}
                onChange={(e) => toggle(p.key, e.target.checked)}
                type="checkbox"
              />
              <span>
                {p.label}
                {p.help && <span className="permission-matrix__help"> {p.help}</span>}
              </span>
            </label>
          ))}
        </fieldset>
      ))}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  )
}
