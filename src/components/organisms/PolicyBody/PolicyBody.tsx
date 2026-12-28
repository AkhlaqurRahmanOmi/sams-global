import type { ReactNode } from 'react'

import { TextLink } from '@/components/atoms/TextLink'
import type { PolicyBlock, PolicySegment } from '@/lib/policy'

import './PolicyBody.css'

export interface PolicyBodyProps {
  blocks: PolicyBlock[]
  titleId?: string
  className?: string
}

function renderSegments(segments: PolicySegment[], keyPrefix: string): ReactNode[] {
  return segments.map((segment, index) => {
    const key = `${keyPrefix}-${index}`
    if (segment.kind === 'break') {
      return <br key={key} />
    }

    let node: ReactNode = segment.text
    if (segment.italic) {
      node = <em>{node}</em>
    }
    if (segment.bold) {
      node = <strong>{node}</strong>
    }
    if (segment.href) {
      node = (
        <TextLink className="c-policy-body__link" href={segment.href}>
          {node}
        </TextLink>
      )
    }

    return <span key={key}>{node}</span>
  })
}

export function PolicyBody({ blocks, titleId = 'pol-title', className }: PolicyBodyProps) {
  const classes = ['c-policy-body', className].filter(Boolean).join(' ')

  return (
    <article aria-labelledby={titleId} className={classes}>
      {blocks.map((block, index) => {
        const isFirst = index === 0
        if (block.kind === 'part') {
          const partClass = ['c-policy-body__part', isFirst ? 'c-policy-body__part--first' : '']
            .filter(Boolean)
            .join(' ')
          return (
            <h2 className={partClass} id={block.id} key={block.id}>
              {renderSegments(block.segments, block.id)}
            </h2>
          )
        }
        if (block.kind === 'sec') {
          const secClass = ['c-policy-body__sec', isFirst ? 'c-policy-body__sec--first' : '']
            .filter(Boolean)
            .join(' ')
          return (
            <h3 className={secClass} id={block.id} key={block.id}>
              {renderSegments(block.segments, block.id)}
            </h3>
          )
        }
        if (block.kind === 'sub') {
          return (
            <h4 className="c-policy-body__sub" id={block.id} key={block.id}>
              {renderSegments(block.segments, block.id)}
            </h4>
          )
        }
        if (block.kind === 'ul') {
          return (
            <ul className="c-policy-body__list" key={block.id}>
              {block.items.map((item, itemIdx) => (
                <li className="c-policy-body__item" key={`${block.id}-${itemIdx}`}>
                  {renderSegments(item.segments, `${block.id}-${itemIdx}`)}
                </li>
              ))}
            </ul>
          )
        }
        if (block.kind === 'ol') {
          return (
            <ol className="c-policy-body__list" key={block.id}>
              {block.items.map((item, itemIdx) => (
                <li className="c-policy-body__item" key={`${block.id}-${itemIdx}`}>
                  {renderSegments(item.segments, `${block.id}-${itemIdx}`)}
                </li>
              ))}
            </ol>
          )
        }
        return (
          <p className="c-policy-body__p" key={block.id}>
            {renderSegments(block.segments, block.id)}
          </p>
        )
      })}
    </article>
  )
}
