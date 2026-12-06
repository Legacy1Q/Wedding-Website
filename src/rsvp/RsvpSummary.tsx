import type { RsvpDraft } from './submission'

export function RsvpSummary({ response }: { response: RsvpDraft }) {
  const adultsAttending = response.adults.filter(({ attendance }) => attendance === 'accepted').length

  return (
    <div className="rsvp-summary">
      <section className="rsvp-detail-card">
        <h3>Attendance</h3>
        <ul>
          {response.adults.map((adult, index) => (
            <li key={index}>
              <div className="rsvp-summary-guest">
                <strong>{adult.firstName} {adult.lastName}</strong>
                <span className="rsvp-attendance-status" data-accepted={adult.attendance === 'accepted'}>
                  {adult.attendance === 'accepted' ? 'Joyfully Accepts' : 'Regretfully Declines'}
                </span>
              </div>
              {adult.attendance === 'accepted' && adult.dietary && <p>Dietary restrictions: {adult.dietary}</p>}
            </li>
          ))}
        </ul>
        {response.attendingChildren > 0 && response.childrenDietary && (
          <p>Children’s dietary restrictions: {response.childrenDietary}</p>
        )}
        <dl className="rsvp-attendance-totals">
          <div><dt>Adults attending</dt><dd>{adultsAttending}</dd></div>
          <div><dt>Children attending</dt><dd>{response.attendingChildren}</dd></div>
          <div><dt>Total attending</dt><dd>{adultsAttending + response.attendingChildren}</dd></div>
        </dl>
      </section>
      <section className="rsvp-detail-card">
        <h3>Contact information</h3>
        <p>{response.contact.method === 'email' ? 'Email' : 'Phone'}: {response.contact.value}</p>
        {response.message && <p>Message: {response.message}</p>}
      </section>
    </div>
  )
}
