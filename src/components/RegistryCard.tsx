import type { RegistryRetailer } from '../content/registry'

export function RegistryCard({ retailer, link }: { retailer: RegistryRetailer; link?: string }) {
  return (
    <li className="registry-card">
      <img src={retailer.logo} alt={retailer.logoAlt} width="64" height="52" loading="lazy" />
      <h3>{retailer.name}</h3>
      {retailer.description && <p>{retailer.description}</p>}
      {link ? (
        <a className="registry-button" href={link} target="_blank" rel="noopener noreferrer"
          aria-label={`View ${retailer.name} registry (opens in a new tab)`}>
          View Registry
        </a>
      ) : (
        <button className="registry-button" type="button" disabled>Coming Soon</button>
      )}
    </li>
  )
}
