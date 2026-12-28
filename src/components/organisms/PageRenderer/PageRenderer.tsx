import { Fragment, type ReactNode } from 'react'

import { HeroBlend } from '@/components/organisms/HeroBlend'
import type { HeroData } from '@/lib/hero'
import { hasRealText, isBlockFilled, isSectionFilled, stripHintLines } from '@/lib/pages/fill'
import type {
  CreatedPageContent,
  PageBlock,
  ResolvedBrochureInfo,
  ResolvedStatInfo,
} from '@/lib/pages/types'

import './PageRenderer.css'

export type { ResolvedBrochureInfo, ResolvedStatInfo }

export type PageRendererProps = {
  page: CreatedPageContent
  brochuresBySlug?: Readonly<Record<string, ResolvedBrochureInfo>>
  statisticsById?: Readonly<Record<string, ResolvedStatInfo>>
  draftBanner?: string | null
}

function renderInlineMarkdown(line: string, keyPrefix: string): ReactNode[] {
  const tokens = /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g
  const out: ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  let idx = 0

  while ((match = tokens.exec(line)) !== null) {
    if (match.index > last) {
      out.push(line.slice(last, match.index))
    }
    const key = `${keyPrefix}-${idx++}`
    if (match[2] !== undefined && match[3] !== undefined) {
      const href = match[3]
      const external = /^https?:\/\//i.test(href)
      out.push(
        <a
          key={key}
          className="c-pg-a"
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
        >
          {match[2]}
        </a>,
      )
    } else if (match[4] !== undefined) {
      out.push(<strong key={key}>{match[4]}</strong>)
    } else if (match[5] !== undefined) {
      out.push(<em key={key}>{match[5]}</em>)
    }
    last = tokens.lastIndex
  }
  if (last < line.length) {
    out.push(line.slice(last))
  }
  return out
}

function renderRichMarkdown(rawMd: string, keyPrefix: string): ReactNode {
  const cleaned = stripHintLines(rawMd)
  if (!cleaned) return null

  const lines = cleaned.split('\n')
  const parts: ReactNode[] = []
  let listItems: string[] = []
  let listType: 'ul' | 'ol' | null = null
  let paraLines: string[] = []
  let partIdx = 0

  const flushList = () => {
    if (!listType || listItems.length === 0) return
    const k = `${keyPrefix}-list-${partIdx++}`
    const Tag = listType === 'ol' ? 'ol' : 'ul'
    parts.push(
      <Tag key={k} className="c-pg-tx-l">
        {listItems.map((item, i) => (
          <li key={`${k}-${i}`}>{renderInlineMarkdown(item, `${k}-li-${i}`)}</li>
        ))}
      </Tag>,
    )
    listItems = []
    listType = null
  }

  const flushPara = () => {
    if (paraLines.length === 0) return
    const k = `${keyPrefix}-p-${partIdx++}`
    parts.push(
      <p key={k} className="c-pg-tx-p">
        {paraLines.map((ln, i) => (
          <Fragment key={`${k}-l-${i}`}>
            {i > 0 ? <br /> : null}
            {renderInlineMarkdown(ln, `${k}-r-${i}`)}
          </Fragment>
        ))}
      </p>,
    )
    paraLines = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()
    if (!line.trim()) {
      flushList()
      flushPara()
      continue
    }
    const headingMatch = /^#{2,4}\s+(.*)$/.exec(line)
    if (headingMatch) {
      flushList()
      flushPara()
      const k = `${keyPrefix}-h-${partIdx++}`
      parts.push(
        <h3 key={k} className="c-pg-tx-h">
          {renderInlineMarkdown(headingMatch[1]!, k)}
        </h3>,
      )
      continue
    }
    const ulMatch = /^\s*[-*•–]\s+(.*)$/.exec(line)
    if (ulMatch) {
      flushPara()
      if (listType !== 'ul') {
        flushList()
        listType = 'ul'
      }
      listItems.push(ulMatch[1]!)
      continue
    }
    const olMatch = /^\s*\d+[.)]\s+(.*)$/.exec(line)
    if (olMatch) {
      flushPara()
      if (listType !== 'ol') {
        flushList()
        listType = 'ol'
      }
      listItems.push(olMatch[1]!)
      continue
    }
    flushList()
    paraLines.push(line)
  }

  flushList()
  flushPara()

  return <div className="c-pg-tx">{parts}</div>
}

function buildHeroData(page: CreatedPageContent): HeroData {
  const h = page.hero
  const hasImg = Boolean(h.image?.src)
  const imgObj = hasImg
    ? {
        src: h.image!.src!,
        width: 1200,
        height: 800,
        alt: h.image!.alt ?? '',
      }
    : null

  return {
    key: 'about',
    name: page.title || 'Page',
    route: `/${page.slug}/`,
    eyebrow: null,
    headline: h.headline || page.title || 'Untitled page',
    intro: hasRealText(h.subtitle) ? h.subtitle!.trim() : null,
    primary:
      hasRealText(h.primaryLabel) && hasRealText(h.primaryHref)
        ? { label: h.primaryLabel!.trim(), href: h.primaryHref!.trim() }
        : null,
    secondary:
      hasRealText(h.secondaryLabel) && hasRealText(h.secondaryHref)
        ? { label: h.secondaryLabel!.trim(), href: h.secondaryHref!.trim() }
        : null,
    desktopImage: imgObj,
    phoneImage: imgObj,
    crop: {
      x: h.image?.x ?? 50,
      y: h.image?.y ?? 50,
      zoom: h.image?.zoom ?? 1,
    },
    note: hasRealText(h.details) ? stripHintLines(h.details) : null,
    layout: 'wide',
  }
}

function speakerInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function renderBlock(
  block: PageBlock,
  brochuresBySlug: Readonly<Record<string, ResolvedBrochureInfo>>,
  statisticsById: Readonly<Record<string, ResolvedStatInfo>>,
) {
  switch (block.type) {
    case 'text':
      return renderRichMarkdown(block.md, block.id)

    case 'image': {
      const ratio = block.image.ratio ?? '3:2'
      const aspectRatio = ratio === 'auto' ? undefined : ratio.replace(':', ' / ')
      const x = block.image.x ?? 50
      const y = block.image.y ?? 50
      const zoom = block.image.zoom ?? 1
      return (
        <figure className="c-pg-img">
          <div className="c-pg-img-box" style={aspectRatio ? { aspectRatio } : undefined}>
            <img
              className="c-pg-img-pic"
              src={block.image.src || ''}
              alt={block.image.decorative ? '' : (block.image.alt ?? '')}
              loading="lazy"
              style={{
                objectPosition: `${x}% ${y}%`,
                transform: zoom > 1 ? `scale(${zoom})` : undefined,
                transformOrigin: `${x}% ${y}%`,
              }}
            />
          </div>
          {hasRealText(block.caption) ? (
            <figcaption className="c-pg-img-cap">{block.caption}</figcaption>
          ) : null}
        </figure>
      )
    }

    case 'button': {
      const external = /^https?:\/\//i.test(block.href)
      const cls = block.style === 'secondary' ? 'c-pg-btn2' : 'c-pg-btn'
      return (
        <div className="c-pg-btns">
          <a
            className={cls}
            href={block.href || '#'}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
          >
            {block.label}
            {external ? <span aria-hidden="true"> ↗</span> : null}
          </a>
        </div>
      )
    }

    case 'download': {
      const br = block.brochureSlug ? brochuresBySlug[block.brochureSlug] : undefined
      const isBrochure = block.source === 'brochure' && br
      const title =
        (hasRealText(block.title) ? block.title : br?.title) ||
        block.fileName ||
        'Document'
      const description =
        (hasRealText(block.description) ? block.description : br?.description) || ''
      const href = isBrochure ? `/brochures/${br.slug}/` : block.url || '#'
      const meta = isBrochure
        ? br.sizeLabel || 'PDF brochure'
        : [block.fileName, block.fileSize].filter(Boolean).join(' · ') || 'Document'
      const external = !isBrochure && /^https?:\/\//i.test(href)

      return (
        <div className="c-pg-dl">
          {isBrochure && br.coverSrc ? (
            <img className="c-pg-dl-cover" src={br.coverSrc} alt="" />
          ) : (
            <span className="c-pg-dl-ic" aria-hidden="true">
              PDF
            </span>
          )}
          <div className="c-pg-dl-body">
            <h3 className="c-pg-dl-title">{title}</h3>
            {description ? <p className="c-pg-dl-meta">{description}</p> : null}
            <p className="c-pg-dl-meta">{meta}</p>
            <div className="c-pg-btns">
              <a
                className="c-pg-btn"
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
              >
                {isBrochure ? 'Get the brochure' : 'Download'}
              </a>
            </div>
          </div>
        </div>
      )
    }

    case 'agenda': {
      const days = (block.days ?? [])
        .map((d) => ({
          ...d,
          items: (d.items ?? []).filter((it) => hasRealText(it.title)),
        }))
        .filter((d) => d.items.length > 0)
      if (days.length === 0) return null

      return (
        <div className="c-pg-ag">
          {hasRealText(block.title) ? <h3 className="c-pg-ag-title">{block.title}</h3> : null}
          {days.map((day) => (
            <div key={day.id} className="c-pg-day">
              {hasRealText(day.label) ? <h4 className="c-pg-day-h">{day.label}</h4> : null}
              <ol className="c-pg-day-list">
                {day.items.map((item) => (
                  <li key={item.id} className="c-pg-day-item">
                    <span className="c-pg-day-time">
                      {hasRealText(item.time) ? item.time : ''}
                    </span>
                    <span className="c-pg-day-info">
                      <strong>{item.title}</strong>
                      {hasRealText(item.detail) ? (
                        <span className="c-pg-day-detail">{item.detail}</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )
    }

    case 'speakers': {
      const people = (block.people ?? []).filter((p) => hasRealText(p.name))
      if (people.length === 0) return null

      return (
        <div className="c-pg-spk-wrap">
          {hasRealText(block.title) ? <h3 className="c-pg-ag-title">{block.title}</h3> : null}
          <ul className="c-pg-spk">
            {people.map((person) => {
              const line = [person.role, person.organisation].filter(hasRealText).join(', ')
              return (
                <li key={person.id} className="c-pg-spk-card">
                  {hasRealText(person.photo?.src) ? (
                    <img
                      className="c-pg-spk-ph"
                      src={person.photo!.src!}
                      alt={`Photo of ${person.name}`}
                      style={{
                        objectPosition: `${person.photo?.x ?? 50}% ${person.photo?.y ?? 30}%`,
                      }}
                    />
                  ) : (
                    <span className="c-pg-spk-in" aria-hidden="true">
                      {speakerInitials(person.name)}
                    </span>
                  )}
                  <h4 className="c-pg-dl-title">{person.name}</h4>
                  {line ? <p className="c-pg-dl-meta">{line}</p> : null}
                  {hasRealText(person.bio) ? <p className="c-pg-dl-meta">{person.bio}</p> : null}
                </li>
              )
            })}
          </ul>
        </div>
      )
    }

    case 'statistic': {
      const live = block.statisticId ? statisticsById[block.statisticId] : undefined
      const val = live?.value || block.value || ''
      const label = live?.label || block.label || ''
      const note = live?.note || block.note || ''
      if (!val || !label) return null

      return (
        <div className="c-pg-stat">
          <p className="c-pg-stat-fig">{val}</p>
          <p className="c-pg-stat-label">{label}</p>
          {note ? <p className="c-pg-dl-meta">{note}</p> : null}
        </div>
      )
    }
  }
}

/**
 * Shared public + admin preview renderer for created pages (spec 19 F5, FR-PB-7, FR-PB-13).
 * Unfilled blocks and hidden sections never render.
 */
export function PageRenderer({
  page,
  brochuresBySlug = {},
  statisticsById = {},
  draftBanner = null,
}: PageRendererProps) {
  const hero = buildHeroData(page)
  const visibleSections = (page.sections ?? []).filter(isSectionFilled)

  return (
    <div className="c-pg-root">
      {draftBanner ? (
        <p className="c-pg-banner" role="status">
          {draftBanner}
        </p>
      ) : null}

      <HeroBlend hero={hero} titleId="pg-hero-title" />

      {visibleSections.map((section) => {
        const twoCols = section.layout !== 'full'
        const cols = twoCols
          ? section.columns.map((c) => c.filter(isBlockFilled))
          : [[...section.columns[0], ...section.columns[1]].filter(isBlockFilled)]

        return (
          <section
            key={section.id}
            className={`c-pg-sec--${section.bg}`}
            aria-label={section.heading?.trim() || 'Page section'}
          >
            <div className="c-pg-sec-in">
              {hasRealText(section.heading) ? (
                <h2 className="c-pg-h2">{section.heading}</h2>
              ) : null}
              <div className={`c-pg-cols c-pg-cols--${section.layout}`}>
                {cols.map((blocks, colIdx) => (
                  <div key={`${section.id}-c${colIdx}`} className="c-pg-col">
                    {blocks.map((block) => (
                      <Fragment key={block.id}>
                        {renderBlock(block, brochuresBySlug, statisticsById)}
                      </Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
