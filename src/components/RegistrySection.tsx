import { featuredGifts, type RegistryRetailer } from '../content/registry'
import { RegistryCard } from './RegistryCard'

export function retailerAnchor(id: string) {
  return `registry-${id}`
}

export function RegistrySection({ retailer, link }: { retailer: RegistryRetailer; link: string }) {
  const anchor = retailerAnchor(retailer.id)
  const { items, isPreview } = featuredGifts(retailer)

  return (
    <section id={anchor} className="registry-retailers" aria-labelledby={`${anchor}-title`} tabIndex={-1}>
      <header className="registry-section-heading" data-registry-reveal>
        <img className="registry-logo" src={retailer.logo} alt={retailer.logoAlt} width="64" height="48" loading="lazy" />
        <h2 id={`${anchor}-title`}>{retailer.name} Registry</h2>
        {retailer.description && <p>{retailer.description}</p>}
        <a className="registry-button" href={link} target="_blank" rel="noopener noreferrer"
          aria-label={`View Full Registry at ${retailer.name} (opens in a new tab)`}>
          View Full Registry <span className="registry-link-arrow" aria-hidden="true">↗</span>
        </a>
        <div><span className="registry-divider" aria-hidden="true">◇</span></div>
      </header>
      {items.length > 0 && (
        <>
          <h3 className="registry-gifts-title">Our Most Wanted Gifts</h3>
          {isPreview && <p className="registry-preview-note">Development preview with fictional gifts.</p>}
          <ul className="registry-grid" role="list">
            {items.map((gift) => <RegistryCard key={gift.id} gift={gift} registryUrl={link} />)}
          </ul>
          {!isPreview && items.some(({ price, purchaseStatus }) => price || purchaseStatus) && (
            <p className="registry-gift-detail">Check the retailer for current prices, availability, purchase status, and shipping.</p>
          )}
        </>
      )}
    </section>
  )
}
