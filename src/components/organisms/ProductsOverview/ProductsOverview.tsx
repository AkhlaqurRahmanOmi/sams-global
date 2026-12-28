import { ProductCard } from '@/components/molecules/ProductCard'
import { ProgrammeCard } from '@/components/molecules/ProgrammeCard'
import { StatTiles } from '@/components/organisms/StatTiles'
import type { HomeContent, HomeProgrammeCard } from '@/lib/home'
import type { ShellProduct } from '@/lib/site-shell'
import type { StatSetView } from '@/lib/statistics/set'

import './ProductsOverview.css'

export interface ProductsOverviewProps {
  copy: HomeContent['products']
  institutionProducts: ShellProduct[]
  agencyProducts: ShellProduct[]
  programmeCard: HomeProgrammeCard | null
  headingId?: string
  /** Figures for the CRM card (slot `homeCrm`); nothing renders when empty. */
  crmStats?: StatSetView
}

export function ProductsOverview({
  copy,
  institutionProducts,
  agencyProducts,
  programmeCard,
  headingId = 'products-overview-title',
  crmStats,
}: ProductsOverviewProps) {
  const hasWideAgencyCard = agencyProducts.length === 1 && Boolean(programmeCard)

  return (
    <section aria-labelledby={headingId} className="c-products-overview" id="products">
      <div className="u-container c-products-overview__inner">
        <div className="c-products-overview__header">
          {copy.eyebrow ? (
            <span className="c-products-overview__eyebrow">{copy.eyebrow}</span>
          ) : null}
          <h2 className="c-products-overview__heading" id={headingId}>
            {copy.heading}
          </h2>
          {copy.intro ? <p className="c-products-overview__intro">{copy.intro}</p> : null}
        </div>

        {institutionProducts.length > 0 ? (
          <div className="c-products-overview__group">
            <h3 className="c-products-overview__group-heading">{copy.institutionsHeading}</h3>
            <div className="c-products-overview__grid">
              {institutionProducts.map((product) => (
                <ProductCard key={product.id} product={product} showWorksOnOwn />
              ))}
            </div>
          </div>
        ) : null}

        {agencyProducts.length > 0 || programmeCard ? (
          <div className="c-products-overview__group">
            <h3 className="c-products-overview__group-heading">{copy.agenciesHeading}</h3>
            <div className="c-products-overview__grid">
              {agencyProducts.map((product) => (
                <ProductCard
                  className={hasWideAgencyCard ? 'c-products-overview__card--wide' : undefined}
                  key={product.id}
                  product={product}
                >
                  {product.key === 'crm' && crmStats && crmStats.count > 0 ? (
                    <StatTiles set={crmStats} variant="card" />
                  ) : null}
                </ProductCard>
              ))}
              {programmeCard ? <ProgrammeCard card={programmeCard} /> : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
