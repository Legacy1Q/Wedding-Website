import stationery from '../assets/rsvp-stationery.webp'
import { rsvp } from '../content/rsvp'
import { wedding } from '../content/wedding'
import { RsvpForm } from '../rsvp/RsvpForm'
import './rsvp.css'

export function RsvpPage() {
  return (
    <div className="rsvp-page">
      <section className="rsvp-hero inner-page-hero" aria-labelledby="rsvp-title">
        <img className="rsvp-hero-photo" src={stationery} alt="" fetchPriority="high" />
        <div className="rsvp-hero-copy">
          <span className="rsvp-flourish" aria-hidden="true"><i /><i /></span>
          <time className="rsvp-wedding-date" dateTime={wedding.date.iso}>
            {wedding.date.label}
          </time>
          <h1 id="rsvp-title">Kindly RSVP</h1>
          <p>We look forward to celebrating this special day with you.</p>
          <p className="rsvp-deadline">Please respond by <time dateTime={rsvp.deadline.iso}>{rsvp.deadline.label}</time>.</p>
        </div>
      </section>

      <RsvpForm />
    </div>
  )
}
