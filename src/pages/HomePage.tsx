import { GuestLinks } from '../components/GuestLinks'
import { TravelAccommodations } from '../components/TravelAccommodations'
import { WeddingAnnouncement } from '../components/WeddingAnnouncement'
import { WeddingWelcome } from '../components/WeddingWelcome'
import { WeddingHero } from '../components/WeddingHero'

export function HomePage() {
  return (
    <>
      <WeddingHero />
      <WeddingAnnouncement />
      <WeddingWelcome />
      <GuestLinks />
      <TravelAccommodations />
    </>
  )
}
