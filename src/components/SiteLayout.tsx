import { useLayoutEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { guestLinks } from '../content/guestLinks'
import { wedding } from '../content/wedding'
import { SiteFooter } from './SiteFooter'

const links = [
  { label: 'Home', to: '/' },
  ...guestLinks,
] as const

export function SiteLayout() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const mainRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (navigationType === 'POP') return
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname, navigationType])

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
      <main ref={mainRef} id="main-content" tabIndex={-1}><Outlet /></main>
      <SiteFooter />
    </>
  )
}
