import './FaqList.css'

export interface FaqListProps {
  heading: string
  headingId: string
  items: Array<{ question: string; answer: string }>
}

/** FAQ list as native `<details>`: no JavaScript (spec 18, CP-6; CrmPricing.dc.html:181–186). */
export function FaqList({ heading, headingId, items }: FaqListProps) {
  if (!items.length) return null
  return (
    <section aria-labelledby={headingId} className="c-faq-list">
      <div className="u-container c-faq-list__inner">
        <h2 className="c-faq-list__heading" id={headingId}>
          {heading}
        </h2>
        <div className="c-faq-list__items">
          {items.map((item) => (
            <details className="c-faq-list__item" key={item.question}>
              <summary className="c-faq-list__question">{item.question}</summary>
              <p className="c-faq-list__answer">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
