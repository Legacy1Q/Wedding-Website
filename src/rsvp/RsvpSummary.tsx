import type { RsvpDraft } from './submission'

export function RsvpSummary({ response }: { response: RsvpDraft }) {
  const adultsAttending = response.adults.filter(({ attendance }) => attendance === 'accepted').length

  return (
    <div className="rsvp-summary">
      <ul>
        {response.adults.map((adult, index) => (
          <li key={index}>
            <strong>{adult.firstName} {adult.lastName}</strong>
            {' · '}{adult.attendance === 'accepted' ? 'Joyfully Accepts' : 'Regretfully Declines'}
            {adult.attendance === 'accepted' && adult.dietary && <div>Dietary restrictions: {adult.dietary}</div>}
          </li>
        ))}
      </ul>
      <p>{adultsAttending} adults attending · {response.attendingChildren} children attending</p>
      <p><strong>{adultsAttending + response.attendingChildren} total attending</strong></p>
      {response.attendingChildren > 0 && response.childrenDietary && (
        <p>Children’s dietary restrictions: {response.childrenDietary}</p>
      )}
      <p>{response.contact.method === 'email' ? 'Email' : 'Phone'}: {response.contact.value}</p>
      {response.message && <p>Message: {response.message}</p>}
    </div>
  )
}
