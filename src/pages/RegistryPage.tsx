import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gifts from '../assets/registry/gift-table.webp'
import engagement from '../assets/engagement.jpg'
import { RegistrySection, retailerAnchor } from '../components/RegistrySection'
import { registryCopy, registryLink, retailers } from '../content/registry'
import { wedding } from '../content/wedding'
import './registry.css'

const photoFiles = import.meta.glob<string>(
  '../assets/registry-{hero,closing}.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)

// Registry-specific uploads override the default hero and engagement portrait.
const photos = Object.entries(photoFiles)
const heroPhoto = photos.find(([path]) => path.includes('/registry-hero.'))?.[1] ?? gifts
const closingPhoto = photos.find(([path]) => path.includes('/registry-closing.'))?.[1] ?? engagement
const activeRetailers = retailers
  .filter(({ isActive }) => isActive)
  .flatMap((retailer) => {
    const link = registryLink(retailer.registryUrl)
    return link ? [{ retailer, link }] : []
  })
  .sort((left, right) => left.retailer.displayOrder - right.retailer.displayOrder)

export function RegistryPage() {
  const page = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add('registry-revealed')
        observer.unobserve(target)
      }
    }, { threshold: 0.12 })

    page.current?.querySelectorAll('[data-registry-reveal]').forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="registry-page" ref={page}>
      <section className="registry-hero inner-page-hero" aria-labelledby="registry-title">
        <img src={heroPhoto} alt="" fetchPriority="high" />
        <div className="registry-hero-copy">
          <span className="registry-divider" aria-hidden="true">◇</span>
          <time dateTime={wedding.date.iso}>{wedding.date.label}</time>
          <h1 id="registry-title">Our Wedding Registry</h1>
          <p>{registryCopy.subtitle}</p>
        </div>
      </section>

      <section className="registry-thanks" aria-labelledby="registry-thanks-title">
        <div className="registry-letter" data-registry-reveal>
          <span className="registry-monogram" aria-hidden="true">{wedding.groom[0]} &amp; {wedding.bride[0]}</span>
          <h2 id="registry-thanks-title">{registryCopy.thanksHeading}</h2>
          <p>{registryCopy.thanks}</p>
          <span className="registry-divider" aria-hidden="true">◇</span>
        </div>
      </section>

      {activeRetailers.length > 0 && (
        <nav className="registry-quick-nav" aria-label="Jump to a retailer">
          <ul>
            {activeRetailers.map(({ retailer }) => (
              <li key={retailer.id}>
                <a href={`#${retailerAnchor(retailer.id)}`}>{retailer.name}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="registry-retailer-list">
        {activeRetailers.map(({ retailer, link }) => (
          <RegistrySection key={retailer.id} retailer={retailer} link={link} />
        ))}
      </div>

      <section className="registry-closing" aria-labelledby="registry-closing-title">
        <div className="registry-closing-inner">
          <img src={closingPhoto} alt={`${wedding.groom} and ${wedding.bride} together`} loading="lazy" decoding="async" data-registry-reveal />
          <div className="registry-closing-copy" data-registry-reveal>
            <span className="registry-divider" aria-hidden="true">◇</span>
            <h2 id="registry-closing-title">{registryCopy.closingHeading}</h2>
            <figure className="registry-scripture">
              <blockquote>“{registryCopy.verse}”</blockquote>
              <figcaption>{registryCopy.reference}</figcaption>
            </figure>
            <p>{registryCopy.closing}</p>
            <Link className="registry-button" to="/">Return to Homepage</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
