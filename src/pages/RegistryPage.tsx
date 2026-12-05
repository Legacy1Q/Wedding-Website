import { Link } from 'react-router-dom'
import sunrise from '../assets/sunrise.jpg'
import engagement from '../assets/engagement.jpg'
import { RegistryCard } from '../components/RegistryCard'
import { registryCopy, registryLink, retailers } from '../content/registry'
import { wedding } from '../content/wedding'
import './registry.css'

const photoFiles = import.meta.glob<string>(
  '../assets/registry-{hero,closing}.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)

// Existing wedding photos serve as stand-ins until registry photos are added.
const photos = Object.entries(photoFiles)
const heroPhoto = photos.find(([path]) => path.includes('/registry-hero.'))?.[1] ?? sunrise
const closingPhoto = photos.find(([path]) => path.includes('/registry-closing.'))?.[1] ?? engagement
const hideUnfinished = import.meta.env.VITE_HIDE_UNCONFIGURED_REGISTRIES === 'true'
const registryCards = retailers
  .filter(({ isActive }) => isActive)
  .map((retailer) => ({ retailer, link: registryLink(retailer.registryUrl) }))
  .filter(({ link }) => link || !hideUnfinished)
  .sort((left, right) => left.retailer.displayOrder - right.retailer.displayOrder)

export function RegistryPage() {
  return (
    <div className="registry-page">
      <section className="registry-hero" aria-labelledby="registry-title">
        <img src={heroPhoto} alt="" fetchPriority="high" />
        <div className="registry-hero-copy">
          <h1 id="registry-title">Our Wedding Registry</h1>
          <p>{registryCopy.subtitle}</p>
          <time dateTime={wedding.date.iso}>{wedding.date.label}</time>
        </div>
      </section>

      <section className="registry-thanks" aria-labelledby="registry-thanks-title">
        <h2 id="registry-thanks-title">{registryCopy.thanksHeading}</h2>
        <p>{registryCopy.thanks}</p>
      </section>

      <section className="registry-retailers" aria-labelledby="registry-retailers-title">
        <h2 id="registry-retailers-title">Wedding Registries</h2>
        {registryCards.length > 0 ? (
          <ul className="registry-grid">
            {registryCards.map(({ retailer, link }) => (
              <RegistryCard key={retailer.id} retailer={retailer} link={link} />
            ))}
          </ul>
        ) : <p>Registry links are coming soon.</p>}
      </section>

      <section className="registry-closing" aria-labelledby="registry-closing-title">
        <img src={closingPhoto} alt={`${wedding.groom} and ${wedding.bride} together`} loading="lazy" decoding="async" />
        <h2 id="registry-closing-title">{registryCopy.closingHeading}</h2>
        <figure className="registry-scripture">
          <blockquote>“{registryCopy.verse}”</blockquote>
          <figcaption>{registryCopy.reference}</figcaption>
        </figure>
        <p>{registryCopy.closing}</p>
        <Link className="registry-button" to="/">Return to Homepage</Link>
      </section>
    </div>
  )
}
