import { RsvpProgress } from '../components/RsvpProgress'
import { rsvp } from '../content/rsvp'
import { wedding } from '../content/wedding'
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

      <section className="rsvp-panel" aria-labelledby="rsvp-invitation-title">
        <RsvpProgress currentStep={0} />
        <div className="rsvp-invitation">
          <h2 id="rsvp-invitation-title">Find Your Invitation</h2>
          <p>Invitation lookup will be available when RSVPs open. Keep your invitation code handy.</p>
        </div>
      </section>
    </div>
  )
}
