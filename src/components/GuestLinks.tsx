import { Link } from 'react-router-dom'
import { guestLinks } from '../content/guestLinks'

export function GuestLinks() {
  return (
    <section className="guest-links" aria-labelledby="guest-links-heading">
      <h2 id="guest-links-heading">Join Our Journey</h2>
      <nav aria-labelledby="guest-links-heading">
        {guestLinks.map(({ label, to }) => (
          <Link key={to} to={to}>{label}</Link>
        ))}
      </nav>
    </section>
  )
}
