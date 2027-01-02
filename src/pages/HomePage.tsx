import { GuestLinks } from '../components/GuestLinks'
import { TravelAccommodations } from '../components/TravelAccommodations'
import { WeddingAnnouncement } from '../components/WeddingAnnouncement'
import { WeddingDayDetails } from '../components/WeddingDayDetails'
import { WeddingWelcome } from '../components/WeddingWelcome'
import { WeddingHero } from '../components/WeddingHero'

import { useScrollReveal } from '../lib/useScrollReveal'
import './home.css'

export function HomePage() {
  const page = useScrollReveal('[data-home-reveal]', 'home-revealed')
  return (
    <div className="home-page" ref={page}>
      <WeddingHero />
      <WeddingAnnouncement />
      <WeddingWelcome />
      <WeddingDayDetails />
      <GuestLinks />
      <TravelAccommodations />
    </div>
  )
}
