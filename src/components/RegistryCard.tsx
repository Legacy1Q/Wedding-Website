import type { RegistryRetailer } from '../content/registry'

export function RegistryCard({ retailer, link }: { retailer: RegistryRetailer; link?: string }) {
  return (
    <li className="registry-card" data-registry-reveal>
      <div className="registry-card-photo" aria-hidden="true">
        {retailer.photo && <img src={retailer.photo} alt="" width="640" height="400" loading="lazy" decoding="async" />}
      </div>
      <div className="registry-card-body">
        <img className="registry-logo" src={retailer.logo} alt={retailer.logoAlt} width="64" height="48" loading="lazy" />
        <h3>{retailer.name}</h3>
        {retailer.description && <p>{retailer.description}</p>}
        {link ? (
          <a className="registry-button" href={link} target="_blank" rel="noopener noreferrer"
            aria-label={`View ${retailer.name} registry (opens in a new tab)`}>
            View Registry <span className="registry-link-arrow" aria-hidden="true">↗</span>
          </a>
        ) : (
          <button className="registry-button" type="button" disabled>Coming Soon</button>
        )}
      </div>
    </li>
  )
}
