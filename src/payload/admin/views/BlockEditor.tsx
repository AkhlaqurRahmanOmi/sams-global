'use client'

import { useRef } from 'react'

import type { PageBlock } from '@/lib/pages/types'

import { Button } from '../atoms/Button'
import { Pill } from '../atoms/Pill'
import { FocalPointPicker } from '../molecules/FocalPointPicker'
import { RichTextBar } from '../molecules/RichTextBar'

export type PageMediaOption = {
  id: string
  url: string
  alt: string
  filename: string
}

export type PageBrochureOption = {
  slug: string
  title: string
}

export type PageStatOption = {
  id: string
  value: string
  label: string
}

export type BlockEditorProps = {
  block: PageBlock
  index: number
  total: number
  canMoveColumn: boolean
  otherColumnLabel: string
  mediaOptions: readonly PageMediaOption[]
  brochures: readonly PageBrochureOption[]
  statistics: readonly PageStatOption[]
  disabled?: boolean
  onChange: (next: PageBlock) => void
  onMove: (dir: -1 | 1) => void
  onMoveColumn: () => void
  onDuplicate: () => void
  onRemove: () => void
}

const BLOCK_LABELS: Record<PageBlock['type'], string> = {
  text: 'Text',
  image: 'Image',
  button: 'Button',
  download: 'Download',
  agenda: 'Agenda',
  speakers: 'Speakers',
  statistic: 'Statistic',
}

export function BlockEditor({
  block,
  index,
  total,
  canMoveColumn,
  otherColumnLabel,
  mediaOptions,
  brochures,
  statistics,
  disabled = false,
  onChange,
  onMove,
  onMoveColumn,
  onDuplicate,
  onRemove,
}: BlockEditorProps) {
  const textRef = useRef<HTMLTextAreaElement>(null)

  const commit = (updated: PageBlock) => {
    onChange({ ...updated, ph: false })
  }

  return (
    <div className="c-adm-pages__block">
      <div className="c-adm-pages__row-head">
        <div className="c-adm-pages__pills">
          <strong>{BLOCK_LABELS[block.type]}</strong>
          {block.ph ? <Pill tone="pending">Starter hint</Pill> : null}
        </div>
        <div className="c-adm-pages__row-actions">
          <Button
            size="sm"
            variant="quiet"
            disabled={disabled || index === 0}
            onClick={() => onMove(-1)}
          >
            ↑
          </Button>
          <Button
            size="sm"
            variant="quiet"
            disabled={disabled || index >= total - 1}
            onClick={() => onMove(1)}
          >
            ↓
          </Button>
          {canMoveColumn ? (
            <Button size="sm" variant="quiet" disabled={disabled} onClick={onMoveColumn}>
              {otherColumnLabel}
            </Button>
          ) : null}
          <Button size="sm" variant="quiet" disabled={disabled} onClick={onDuplicate}>
            Duplicate
          </Button>
          <Button size="sm" variant="quiet" disabled={disabled} onClick={onRemove}>
            Remove
          </Button>
        </div>
      </div>

      {block.type === 'text' ? (
        <div className="c-adm-pages__field">
          <RichTextBar
            label="Text block"
            value={block.md}
            onChange={(next) => commit({ ...block, md: next })}
            textareaRef={textRef}
            disabled={disabled}
          />
          <textarea
            ref={textRef}
            rows={5}
            aria-label="Text block content"
            className="c-adm-pages__textarea"
            disabled={disabled}
            value={block.md}
            onChange={(e) => commit({ ...block, md: e.target.value })}
          />
        </div>
      ) : null}

      {block.type === 'image' ? (
        <>
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Photo</label>
            <select
              aria-label="Choose photo"
              className="c-adm-pages__select"
              disabled={disabled}
              value={block.image.mediaId ?? ''}
              onChange={(e) => {
                const chosen = mediaOptions.find((m) => m.id === e.target.value)
                commit({
                  ...block,
                  image: {
                    ...block.image,
                    mediaId: chosen?.id ?? null,
                    src: chosen?.url ?? '',
                    alt: block.image.alt || chosen?.alt || '',
                  },
                })
              }}
            >
              <option value="">Choose an uploaded photo…</option>
              {mediaOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.filename} {m.alt ? `(${m.alt.slice(0, 40)})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="c-adm-pages__grid2">
            <div className="c-adm-pages__field">
              <label className="c-adm-pages__label">Alt text</label>
              <input
                className="c-adm-pages__input"
                disabled={disabled || Boolean(block.image.decorative)}
                value={block.image.alt ?? ''}
                onChange={(e) =>
                  commit({ ...block, image: { ...block.image, alt: e.target.value } })
                }
              />
            </div>
            <div className="c-adm-pages__field">
              <label className="c-adm-pages__label">Aspect ratio</label>
              <select
                className="c-adm-pages__select"
                disabled={disabled}
                value={block.image.ratio ?? '3:2'}
                onChange={(e) =>
                  commit({
                    ...block,
                    image: {
                      ...block.image,
                      ratio: e.target.value as '16:9' | '3:2' | '4:3' | '1:1' | 'auto',
                    },
                  })
                }
              >
                <option value="16:9">16:9</option>
                <option value="3:2">3:2</option>
                <option value="4:3">4:3</option>
                <option value="1:1">1:1</option>
                <option value="auto">Original</option>
              </select>
            </div>
          </div>
          <label className="c-adm-pages__check">
            <input
              type="checkbox"
              checked={Boolean(block.image.decorative)}
              disabled={disabled}
              onChange={(e) =>
                commit({ ...block, image: { ...block.image, decorative: e.target.checked } })
              }
            />
            <span>Decorative image (leave alt empty)</span>
          </label>
          <FocalPointPicker
            x={block.image.x ?? 50}
            y={block.image.y ?? 50}
            zoom={block.image.zoom ?? 1}
            disabled={disabled}
            onChange={({ x, y, zoom }) =>
              commit({ ...block, image: { ...block.image, x, y, zoom } })
            }
          />
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Caption (optional)</label>
            <input
              className="c-adm-pages__input"
              disabled={disabled}
              value={block.caption ?? ''}
              onChange={(e) => commit({ ...block, caption: e.target.value })}
            />
          </div>
        </>
      ) : null}

      {block.type === 'button' ? (
        <div className="c-adm-pages__grid2">
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Button label</label>
            <input
              className="c-adm-pages__input"
              disabled={disabled}
              value={block.label}
              onChange={(e) => commit({ ...block, label: e.target.value })}
            />
          </div>
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Button link</label>
            <input
              className="c-adm-pages__input"
              placeholder="/contact/ or https://…"
              disabled={disabled}
              value={block.href}
              onChange={(e) => commit({ ...block, href: e.target.value })}
            />
          </div>
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Style</label>
            <select
              className="c-adm-pages__select"
              disabled={disabled}
              value={block.style}
              onChange={(e) =>
                commit({ ...block, style: e.target.value as 'primary' | 'secondary' })
              }
            >
              <option value="primary">Primary (orange pill)</option>
              <option value="secondary">Secondary (outline)</option>
            </select>
          </div>
        </div>
      ) : null}

      {block.type === 'download' ? (
        <div className="c-adm-pages__grid2">
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Source</label>
            <select
              className="c-adm-pages__select"
              disabled={disabled}
              value={block.source}
              onChange={(e) =>
                commit({ ...block, source: e.target.value as 'brochure' | 'file' })
              }
            >
              <option value="brochure">Published brochure</option>
              <option value="file">Direct file URL</option>
            </select>
          </div>
          {block.source === 'brochure' ? (
            <div className="c-adm-pages__field">
              <label className="c-adm-pages__label">Brochure</label>
              <select
                className="c-adm-pages__select"
                disabled={disabled}
                value={block.brochureSlug ?? ''}
                onChange={(e) => commit({ ...block, brochureSlug: e.target.value })}
              >
                <option value="">Select a brochure…</option>
                {brochures.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="c-adm-pages__field">
              <label className="c-adm-pages__label">File link URL</label>
              <input
                className="c-adm-pages__input"
                disabled={disabled}
                value={block.url ?? ''}
                onChange={(e) => commit({ ...block, url: e.target.value })}
              />
            </div>
          )}
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Custom title (optional)</label>
            <input
              className="c-adm-pages__input"
              disabled={disabled}
              value={block.title ?? ''}
              onChange={(e) => commit({ ...block, title: e.target.value })}
            />
          </div>
          <div className="c-adm-pages__field">
            <label className="c-adm-pages__label">Description (optional)</label>
            <input
              className="c-adm-pages__input"
              disabled={disabled}
              value={block.description ?? ''}
              onChange={(e) => commit({ ...block, description: e.target.value })}
            />
          </div>
        </div>
      ) : null}

      {block.type === 'agenda' ? (
        <div className="c-adm-pages__field">
          <label className="c-adm-pages__label">Agenda heading (optional)</label>
          <input
            className="c-adm-pages__input"
            disabled={disabled}
            value={block.title ?? ''}
            onChange={(e) => commit({ ...block, title: e.target.value })}
          />
          {block.days.map((day, dIdx) => (
            <div key={day.id} className="c-adm-pages__subbox">
              <div className="c-adm-pages__row-head">
                <input
                  className="c-adm-pages__input"
                  aria-label={`Day ${dIdx + 1} label`}
                  placeholder="Day label (e.g. Day 1 · Tuesday)"
                  disabled={disabled}
                  value={day.label}
                  onChange={(e) =>
                    commit({
                      ...block,
                      days: block.days.map((d, i) =>
                        i === dIdx ? { ...d, label: e.target.value } : d,
                      ),
                    })
                  }
                />
                {block.days.length > 1 ? (
                  <Button
                    size="sm"
                    variant="quiet"
                    disabled={disabled}
                    onClick={() =>
                      commit({
                        ...block,
                        days: block.days.filter((_, i) => i !== dIdx),
                      })
                    }
                  >
                    Remove day
                  </Button>
                ) : null}
              </div>
              {day.items.map((item, sIdx) => (
                <div key={item.id} className="c-adm-pages__grid2">
                  <input
                    className="c-adm-pages__input"
                    placeholder="Time (e.g. 09:30)"
                    disabled={disabled}
                    value={item.time}
                    onChange={(e) =>
                      commit({
                        ...block,
                        days: block.days.map((d, i) =>
                          i === dIdx
                            ? {
                                ...d,
                                items: d.items.map((it, j) =>
                                  j === sIdx ? { ...it, time: e.target.value } : it,
                                ),
                              }
                            : d,
                        ),
                      })
                    }
                  />
                  <input
                    className="c-adm-pages__input"
                    placeholder="Session title"
                    disabled={disabled}
                    value={item.title}
                    onChange={(e) =>
                      commit({
                        ...block,
                        days: block.days.map((d, i) =>
                          i === dIdx
                            ? {
                                ...d,
                                items: d.items.map((it, j) =>
                                  j === sIdx ? { ...it, title: e.target.value } : it,
                                ),
                              }
                            : d,
                        ),
                      })
                    }
                  />
                  <input
                    className="c-adm-pages__input c-adm-pages__full"
                    placeholder="Session detail (optional)"
                    disabled={disabled}
                    value={item.detail ?? ''}
                    onChange={(e) =>
                      commit({
                        ...block,
                        days: block.days.map((d, i) =>
                          i === dIdx
                            ? {
                                ...d,
                                items: d.items.map((it, j) =>
                                  j === sIdx ? { ...it, detail: e.target.value } : it,
                                ),
                              }
                            : d,
                        ),
                      })
                    }
                  />
                </div>
              ))}
              <div>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={disabled}
                  onClick={() =>
                    commit({
                      ...block,
                      days: block.days.map((d, i) =>
                        i === dIdx
                          ? {
                              ...d,
                              items: [
                                ...d.items,
                                {
                                  id: `sess-${Date.now()}-${d.items.length}`,
                                  time: '',
                                  title: '',
                                  detail: '',
                                },
                              ],
                            }
                          : d,
                      ),
                    })
                  }
                >
                  + Add session
                </Button>
              </div>
            </div>
          ))}
          <div>
            <Button
              size="sm"
              variant="secondary"
              disabled={disabled}
              onClick={() =>
                commit({
                  ...block,
                  days: [
                    ...block.days,
                    {
                      id: `day-${Date.now()}`,
                      label: '',
                      items: [{ id: `sess-${Date.now()}`, time: '', title: '', detail: '' }],
                    },
                  ],
                })
              }
            >
              + Add day
            </Button>
          </div>
        </div>
      ) : null}

      {block.type === 'speakers' ? (
        <div className="c-adm-pages__field">
          <label className="c-adm-pages__label">Speakers heading (optional)</label>
          <input
            className="c-adm-pages__input"
            disabled={disabled}
            value={block.title ?? ''}
            onChange={(e) => commit({ ...block, title: e.target.value })}
          />
          {block.people.map((person, pIdx) => (
            <div key={person.id} className="c-adm-pages__subbox">
              <div className="c-adm-pages__row-head">
                <strong>Speaker {pIdx + 1}</strong>
                {block.people.length > 1 ? (
                  <Button
                    size="sm"
                    variant="quiet"
                    disabled={disabled}
                    onClick={() =>
                      commit({
                        ...block,
                        people: block.people.filter((_, i) => i !== pIdx),
                      })
                    }
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
              <div className="c-adm-pages__grid2">
                <input
                  className="c-adm-pages__input"
                  placeholder="Speaker name"
                  disabled={disabled}
                  value={person.name}
                  onChange={(e) =>
                    commit({
                      ...block,
                      people: block.people.map((p, i) =>
                        i === pIdx ? { ...p, name: e.target.value } : p,
                      ),
                    })
                  }
                />
                <input
                  className="c-adm-pages__input"
                  placeholder="Role / job title"
                  disabled={disabled}
                  value={person.role ?? ''}
                  onChange={(e) =>
                    commit({
                      ...block,
                      people: block.people.map((p, i) =>
                        i === pIdx ? { ...p, role: e.target.value } : p,
                      ),
                    })
                  }
                />
                <input
                  className="c-adm-pages__input"
                  placeholder="Organisation"
                  disabled={disabled}
                  value={person.organisation ?? ''}
                  onChange={(e) =>
                    commit({
                      ...block,
                      people: block.people.map((p, i) =>
                        i === pIdx ? { ...p, organisation: e.target.value } : p,
                      ),
                    })
                  }
                />
                <input
                  className="c-adm-pages__input"
                  placeholder="Short bio (optional)"
                  disabled={disabled}
                  value={person.bio ?? ''}
                  onChange={(e) =>
                    commit({
                      ...block,
                      people: block.people.map((p, i) =>
                        i === pIdx ? { ...p, bio: e.target.value } : p,
                      ),
                    })
                  }
                />
              </div>
            </div>
          ))}
          <div>
            <Button
              size="sm"
              variant="secondary"
              disabled={disabled}
              onClick={() =>
                commit({
                  ...block,
                  people: [
                    ...block.people,
                    { id: `sp-${Date.now()}`, name: '', role: '', organisation: '', bio: '' },
                  ],
                })
              }
            >
              + Add speaker
            </Button>
          </div>
        </div>
      ) : null}

      {block.type === 'statistic' ? (
        <div className="c-adm-pages__field">
          <label className="c-adm-pages__label">Statistic</label>
          <select
            className="c-adm-pages__select"
            disabled={disabled}
            value={block.statisticId ?? ''}
            onChange={(e) => {
              const chosen = statistics.find((s) => s.id === e.target.value)
              commit({
                ...block,
                statisticId: chosen?.id ?? null,
                value: chosen?.value ?? '',
                label: chosen?.label ?? '',
              })
            }}
          >
            <option value="">Select a published statistic…</option>
            {statistics.map((s) => (
              <option key={s.id} value={s.id}>
                {s.value} — {s.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  )
}
