import { giftLink, type FeaturedGift } from '../content/registry'

export function RegistryCard({ gift, registryUrl }: { gift: FeaturedGift; registryUrl: string }) {
  return (
    <li className="registry-card" data-registry-reveal>
      {gift.image && (
        <div className="registry-card-photo">
          <img src={gift.image} alt={gift.imageAlt ?? ''} loading="lazy" decoding="async" />
        </div>
      )}
      <div className="registry-card-body">
        {gift.isMostWanted && <span className="registry-gift-label">Most Wanted</span>}
        <h4>{gift.name}</h4>
        {gift.category && <p className="registry-gift-detail">{gift.category}</p>}
        {gift.description && <p>{gift.description}</p>}
        {gift.personalNote && <p className="registry-gift-note">“{gift.personalNote}”</p>}
        {gift.price && <p className="registry-gift-detail">Reference price {gift.price}</p>}
        {gift.purchaseStatus === 'purchased' && <p className="registry-gift-detail">Marked purchased</p>}
        <a className="registry-button" href={giftLink(gift, registryUrl)} target="_blank"
          rel="noopener noreferrer" aria-label={`View Gift: ${gift.name} (opens in a new tab)`}>
          View Gift <span className="registry-link-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </li>
  )
}
