import { Link } from 'react-router-dom'
import { guestLinks } from '../content/guestLinks'
import { homePhotos } from '../content/homePhotos'

const journeyCopy = {
  '/our-story': {
    icon: 'M12 20s-8-4.6-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5.4-8 10-8 10Z',
    description: 'Get to know us and the moments that brought us here.',
    action: 'Read Our Story',
  },
  '/rsvp': {
    icon: 'M3 5h18v14H3z M3 6l9 7 9-7',
    description: 'Let us know if you’ll be celebrating with us.',
    action: 'Respond to the Invitation',
  },
  '/registry': {
    icon: 'M4 11h16v9H4z M3 7h18v4H3z M12 7v13m0-13c-5 0-6-1-6-3a2 2 0 0 1 3.4-1.4C10.6 3.8 12 7 12 7Zm0 0c5 0 6-1 6-3a2 2 0 0 0-3.4-1.4C13.4 3.8 12 7 12 7Z',
    description: 'Explore our wish lists as we make a home together.',
    action: 'Explore the Registry',
  },
} satisfies Record<(typeof guestLinks)[number]['to'], { icon: string; description: string; action: string }>

export function GuestLinks() {
  return (
    <section className="guest-links" aria-labelledby="guest-links-heading">
      <h2 id="guest-links-heading">Join Our Journey</h2>
      <span className="home-divider" aria-hidden="true">◇</span>
      <nav aria-labelledby="guest-links-heading">
        {guestLinks.map(({ label, to }) => {
          const { icon, description, action } = journeyCopy[to]

          return (
            <Link key={to} to={to} className="journey-card" aria-label={action} data-home-reveal>
              <span className="home-card-photo journey-photo">
                <img src={homePhotos[to]} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="journey-card-copy">
                <svg className="journey-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d={icon} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
                <span className="journey-card-title">{label}</span>
                <span className="journey-description">{description}</span>
                <span className="home-card-action">{action} <span className="home-arrow" aria-hidden="true">→</span></span>
              </span>
            </Link>
          )
        })}
      </nav>
    </section>
  )
}
