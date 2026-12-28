'use client'

import { PAGE_BACKGROUNDS, PAGE_LAYOUTS, switchSectionLayout } from '@/lib/pages/layout'
import { newEmptyBlock } from '@/lib/pages/starters'
import type {
  PageBackgroundKey,
  PageBlock,
  PageLayoutKey,
  PageSection,
} from '@/lib/pages/types'

import { Button } from '../atoms/Button'
import {
  BlockEditor,
  type PageBrochureOption,
  type PageMediaOption,
  type PageStatOption,
} from './BlockEditor'

export type SectionBuilderProps = {
  sections: readonly PageSection[]
  mediaOptions: readonly PageMediaOption[]
  brochures: readonly PageBrochureOption[]
  statistics: readonly PageStatOption[]
  disabled?: boolean
  onChange: (next: PageSection[]) => void
}

const ADD_BLOCK_TYPES: ReadonlyArray<{ type: PageBlock['type']; label: string }> = [
  { type: 'text', label: 'Text' },
  { type: 'image', label: 'Image' },
  { type: 'button', label: 'Button' },
  { type: 'download', label: 'Download' },
  { type: 'agenda', label: 'Agenda' },
  { type: 'speakers', label: 'Speakers' },
  { type: 'statistic', label: 'Add a statistic' },
]

function moveArr<T>(arr: readonly T[], index: number, dir: -1 | 1): T[] {
  const next = [...arr]
  const target = index + dir
  if (target < 0 || target >= next.length) return next
  ;[next[index], next[target]] = [next[target]!, next[index]!]
  return next
}

function cloneBlock(b: PageBlock): PageBlock {
  return {
    ...(JSON.parse(JSON.stringify(b)) as PageBlock),
    id: `blk-${Math.random().toString(36).slice(2, 9)}`,
  }
}

function cloneSection(s: PageSection): PageSection {
  const cloned = JSON.parse(JSON.stringify(s)) as PageSection
  return {
    ...cloned,
    id: `sec-${Math.random().toString(36).slice(2, 9)}`,
    columns: [cloned.columns[0].map(cloneBlock), cloned.columns[1].map(cloneBlock)],
  }
}

export function SectionBuilder({
  sections,
  mediaOptions,
  brochures,
  statistics,
  disabled = false,
  onChange,
}: SectionBuilderProps) {
  const updateSection = (idx: number, next: PageSection) => {
    onChange(sections.map((s, i) => (i === idx ? next : s)))
  }

  return (
    <div className="c-adm-pages__field">
      {sections.map((section, secIdx) => {
        const twoCols = section.layout !== 'full'
        const colCount = twoCols ? 2 : 1

        return (
          <section
            key={section.id}
            className="c-adm-pages__section"
            aria-label={`Section ${secIdx + 1}`}
          >
            <div className="c-adm-pages__row-head">
              <strong>Section {secIdx + 1}</strong>
              <div className="c-adm-pages__row-actions">
                <Button
                  size="sm"
                  variant="quiet"
                  disabled={disabled || secIdx === 0}
                  onClick={() => onChange(moveArr(sections, secIdx, -1))}
                >
                  ↑
                </Button>
                <Button
                  size="sm"
                  variant="quiet"
                  disabled={disabled || secIdx >= sections.length - 1}
                  onClick={() => onChange(moveArr(sections, secIdx, 1))}
                >
                  ↓
                </Button>
                <Button
                  size="sm"
                  variant="quiet"
                  disabled={disabled}
                  onClick={() => {
                    const copy = cloneSection(section)
                    const next = [...sections]
                    next.splice(secIdx + 1, 0, copy)
                    onChange(next)
                  }}
                >
                  Duplicate
                </Button>
                <Button
                  size="sm"
                  variant="quiet"
                  disabled={disabled}
                  onClick={() => onChange(sections.filter((_, i) => i !== secIdx))}
                >
                  Remove
                </Button>
              </div>
            </div>

            <div className="c-adm-pages__grid2">
              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label">Layout</label>
                <select
                  className="c-adm-pages__select"
                  disabled={disabled}
                  value={section.layout}
                  onChange={(e) =>
                    updateSection(
                      secIdx,
                      switchSectionLayout(section, e.target.value as PageLayoutKey),
                    )
                  }
                >
                  {PAGE_LAYOUTS.map((l) => (
                    <option key={l.key} value={l.key}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label">Background</label>
                <select
                  className="c-adm-pages__select"
                  disabled={disabled}
                  value={section.bg}
                  onChange={(e) =>
                    updateSection(secIdx, { ...section, bg: e.target.value as PageBackgroundKey })
                  }
                >
                  {PAGE_BACKGROUNDS.map((bg) => (
                    <option key={bg.key} value={bg.key}>
                      {bg.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="c-adm-pages__field">
                <label className="c-adm-pages__label">Section heading (optional)</label>
                <input
                  className="c-adm-pages__input"
                  disabled={disabled}
                  value={section.heading ?? ''}
                  onChange={(e) => updateSection(secIdx, { ...section, heading: e.target.value })}
                />
              </div>

              <div className="c-adm-pages__field">
                <label className="c-adm-pages__check">
                  <input
                    type="checkbox"
                    checked={Boolean(section.hidden)}
                    disabled={disabled}
                    onChange={(e) =>
                      updateSection(secIdx, { ...section, hidden: e.target.checked })
                    }
                  />
                  <span>Hide this section on the published page</span>
                </label>
              </div>
            </div>

            <div className={`c-adm-pages__cols${twoCols ? ' c-adm-pages__cols--2' : ''}`}>
              {Array.from({ length: colCount }).map((_, colIdx) => {
                const blocks = section.columns[colIdx] ?? []
                const otherIdx = colIdx === 0 ? 1 : 0
                return (
                  <div key={`${section.id}-col-${colIdx}`} className="c-adm-pages__col-box">
                    <span className="c-adm-pages__label">
                      {twoCols ? (colIdx === 0 ? 'Left column' : 'Right column') : 'Full-width blocks'}
                    </span>
                    {blocks.map((block, bIdx) => (
                      <BlockEditor
                        key={block.id}
                        block={block}
                        index={bIdx}
                        total={blocks.length}
                        canMoveColumn={twoCols}
                        otherColumnLabel={colIdx === 0 ? 'Move →' : '← Move'}
                        mediaOptions={mediaOptions}
                        brochures={brochures}
                        statistics={statistics}
                        disabled={disabled}
                        onChange={(nextBlock) => {
                          const nextCols: [PageBlock[], PageBlock[]] = [
                            [...section.columns[0]],
                            [...section.columns[1]],
                          ]
                          nextCols[colIdx] = blocks.map((b, i) => (i === bIdx ? nextBlock : b))
                          updateSection(secIdx, { ...section, columns: nextCols })
                        }}
                        onMove={(dir) => {
                          const nextCols: [PageBlock[], PageBlock[]] = [
                            [...section.columns[0]],
                            [...section.columns[1]],
                          ]
                          nextCols[colIdx] = moveArr(blocks, bIdx, dir)
                          updateSection(secIdx, { ...section, columns: nextCols })
                        }}
                        onMoveColumn={() => {
                          const nextCols: [PageBlock[], PageBlock[]] = [
                            [...section.columns[0]],
                            [...section.columns[1]],
                          ]
                          nextCols[colIdx] = blocks.filter((_, i) => i !== bIdx)
                          nextCols[otherIdx] = [...nextCols[otherIdx]!, block]
                          updateSection(secIdx, { ...section, columns: nextCols })
                        }}
                        onDuplicate={() => {
                          const nextCols: [PageBlock[], PageBlock[]] = [
                            [...section.columns[0]],
                            [...section.columns[1]],
                          ]
                          const copy = cloneBlock(block)
                          nextCols[colIdx]!.splice(bIdx + 1, 0, copy)
                          updateSection(secIdx, { ...section, columns: nextCols })
                        }}
                        onRemove={() => {
                          const nextCols: [PageBlock[], PageBlock[]] = [
                            [...section.columns[0]],
                            [...section.columns[1]],
                          ]
                          nextCols[colIdx] = blocks.filter((_, i) => i !== bIdx)
                          updateSection(secIdx, { ...section, columns: nextCols })
                        }}
                      />
                    ))}

                    <div className="c-adm-pages__add-row">
                      {ADD_BLOCK_TYPES.map((bt) => (
                        <Button
                          key={bt.type}
                          size="sm"
                          variant="secondary"
                          disabled={disabled}
                          onClick={() => {
                            const nextCols: [PageBlock[], PageBlock[]] = [
                              [...section.columns[0]],
                              [...section.columns[1]],
                            ]
                            nextCols[colIdx] = [...blocks, newEmptyBlock(bt.type)]
                            updateSection(secIdx, { ...section, columns: nextCols })
                          }}
                        >
                          + {bt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}

      <div>
        <Button
          variant="secondary"
          disabled={disabled}
          onClick={() =>
            onChange([
              ...sections,
              {
                id: `sec-${Date.now()}`,
                layout: 'full',
                bg: 'white',
                heading: '',
                hidden: false,
                columns: [[], []],
              },
            ])
          }
        >
          + Add section
        </Button>
      </div>
    </div>
  )
}
