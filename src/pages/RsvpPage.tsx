import { rsvp } from '../content/rsvp'
import { wedding } from '../content/wedding'
import { RsvpForm } from '../rsvp/RsvpForm'
import './rsvp.css'

export function RsvpPage() {
  return (
    <div className="rsvp-page">
      <section className="rsvp-hero" aria-labelledby="rsvp-title">
        <time className="rsvp-wedding-date" dateTime={wedding.date.iso}>
          {wedding.date.label}
        </time>
        <h1 id="rsvp-title">Kindly RSVP</h1>
        <p>We look forward to celebrating this special day with you.</p>
        <p>Please respond by <time dateTime={rsvp.deadline.iso}>{rsvp.deadline.label}</time>.</p>
      </section>

      <RsvpForm />
    </div>
  )
}
