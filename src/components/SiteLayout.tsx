import { NavLink, Outlet } from 'react-router-dom'
import { wedding } from '../content/wedding'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'RSVP', to: '/rsvp' },
  { label: 'Registry', to: '/registry' },
] as const

export function SiteLayout() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <NavLink className="monogram" to="/" aria-label="Wedding invitation home">
          {wedding.groom[0]} <span>&</span> {wedding.bride[0]}
        </NavLink>
        <nav aria-label="Main navigation">
          {links.map(({ label, to }) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}><Outlet /></main>
    </>
  )
}
