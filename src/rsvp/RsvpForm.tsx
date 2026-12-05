import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { RsvpProgress } from '../components/RsvpProgress'
import { rsvpIsClosed, simulateRsvpSubmission } from './submission'
import type { Adult, ContactMethod, RsvpDraft } from './submission'
import { RsvpSummary } from './RsvpSummary'

const emptyAdult: Adult = { firstName: '', lastName: '', attendance: '', dietary: '' }
const headings = ['Guest Information', 'Children', 'Contact Information', 'Review RSVP', 'Thank you for responding'] as const

export function RsvpForm() {
  const [step, setStep] = useState(0)
  const [adultCount, setAdultCount] = useState(1)
  const [draft, setDraft] = useState<RsvpDraft>({
    adults: [emptyAdult],
    invitedChildren: 0,
    attendingChildren: 0,
    childrenDietary: '',
    contact: { method: '', value: '' },
    message: '',
  })
  const [response, setResponse] = useState<RsvpDraft>()
  const [closed, setClosed] = useState(rsvpIsClosed)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const changedStep = useRef(false)

  useLayoutEffect(() => {
    if (changedStep.current) heading.current?.focus()
  }, [step, closed])

  function goTo(nextStep: number) {
    changedStep.current = true
    setError('')
    setStep(nextStep)
  }

  function updateDraft<K extends keyof RsvpDraft>(key: K, value: RsvpDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function updateAdult<K extends keyof Adult>(index: number, key: K, value: Adult[K]) {
    setDraft((current) => ({
      ...current,
      adults: current.adults.map((adult, position) =>
        index === position ? { ...adult, [key]: value } : adult,
      ),
    }))
  }

  function changeAdultCount(count: number) {
    setAdultCount(count)
    if (!Number.isInteger(count) || count < 1 || count > 50) return
    setDraft((current) => ({
      ...current,
      adults: Array.from({ length: count }, (_, index) => current.adults[index] ?? emptyAdult),
    }))
  }

  function checkOpen() {
    if (!rsvpIsClosed()) return true
    changedStep.current = true
    setClosed(true)
    return false
  }

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!checkOpen()) return

    if (step === 3) {
      setResponse(simulateRsvpSubmission(draft))
      goTo(4)
      return
    }
    if (step === 0 && draft.adults.some(({ firstName, lastName }) => !firstName.trim() || !lastName.trim())) {
      setError('Enter a first and last name for each adult.')
      return
    }
    if (step === 2 && draft.contact.method === 'phone') {
      const phone = draft.contact.value.trim()
      if (!/^\+?[\d().\s-]+$/.test(phone)) {
        setError('Enter a phone number using digits, spaces, or standard phone punctuation.')
        return
      }
      const digits = phone.replace(/\D/g, '').length
      if (digits < 7 || digits > 15) {
        setError('Enter a phone number with 7 to 15 digits.')
        return
      }
    }
    goTo(step + 1)
  }

  if (closed) {
    return (
      <section className="rsvp-panel rsvp-invitation" aria-labelledby="rsvp-closed">
        <h2 id="rsvp-closed" ref={heading} tabIndex={-1}>RSVPs are closed</h2>
        <p>Please contact Michael or Larissa using the details in the footer if you need help.</p>
      </section>
    )
  }

  return (
    <section className="rsvp-panel" aria-labelledby="rsvp-step-title">
      <RsvpProgress currentStep={step} />
      <div className="rsvp-invitation">
        <h2 id="rsvp-step-title" ref={heading} tabIndex={-1}>{headings[step]}</h2>
        <p className="rsvp-demo">Preview only. Use sample information. Responses and emails are simulated.</p>

        {step === 4 && response ? (
          <>
            <RsvpSummary response={response} />
            {response.contact.method === 'email' && <p>No confirmation email was sent.</p>}
            <p>You can edit this mock response here before the deadline while this page remains open.</p>
            <div className="rsvp-actions">
              <button type="button" onClick={() => { if (checkOpen()) goTo(0) }}>Modify RSVP</button>
              <Link to="/">Return to Homepage</Link>
            </div>
          </>
        ) : (
          <form key={step} className="rsvp-form" onSubmit={advance}>
            {step === 0 && (
              <>
                <label>Number of adults (age 18 or older)
                  <input type="number" min="1" max="50" step="1" required
                    value={adultCount || ''} onChange={(event) => changeAdultCount(Number(event.target.value))} />
                </label>
                {draft.adults.map((adult, index) => (
                  <fieldset key={index}>
                    <legend>Adult {index + 1}</legend>
                    <div className="rsvp-field-pair">
                      <label>First name
                        <input required value={adult.firstName}
                          onChange={(event) => updateAdult(index, 'firstName', event.target.value)} />
                      </label>
                      <label>Last name
                        <input required value={adult.lastName}
                          onChange={(event) => updateAdult(index, 'lastName', event.target.value)} />
                      </label>
                    </div>
                    <label>Attendance
                      <select required value={adult.attendance}
                        onChange={(event) => updateAdult(index, 'attendance', event.target.value as Adult['attendance'])}>
                        <option value="">Select a response</option>
                        <option value="accepted">Joyfully Accepts</option>
                        <option value="declined">Regretfully Declines</option>
                      </select>
                    </label>
                    {adult.attendance === 'accepted' && (
                      <label>Dietary restrictions or allergies (optional)
                        <textarea value={adult.dietary}
                          onChange={(event) => updateAdult(index, 'dietary', event.target.value)} />
                      </label>
                    )}
                  </fieldset>
                ))}
              </>
            )}

            {step === 1 && (
              <>
                <div className="rsvp-field-pair">
                  <label>Invited children (under 18)
                    <input type="number" min="0" step="1" required value={draft.invitedChildren}
                      onChange={(event) => updateDraft('invitedChildren', Number(event.target.value))} />
                  </label>
                  <label>Children attending
                    <input type="number" min="0" max={draft.invitedChildren} step="1" required
                      value={draft.attendingChildren}
                      onChange={(event) => updateDraft('attendingChildren', Number(event.target.value))} />
                  </label>
                </div>
                {draft.attendingChildren > 0 && (
                  <label>Children’s dietary restrictions or allergies (optional)
                    <textarea value={draft.childrenDietary}
                      onChange={(event) => updateDraft('childrenDietary', event.target.value)} />
                  </label>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <label>Contact method
                  <select required value={draft.contact.method}
                    onChange={(event) => {
                      setError('')
                      updateDraft('contact', { method: event.target.value as ContactMethod | '', value: '' })
                    }}>
                    <option value="">Choose email or phone</option>
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                  </select>
                </label>
                {draft.contact.method && (
                  <label>
                    {draft.contact.method === 'email' ? 'Email address' : 'Phone number'}
                    <input
                      key={draft.contact.method}
                      type={draft.contact.method === 'email' ? 'email' : 'tel'}
                      autoComplete={draft.contact.method === 'email' ? 'email' : 'tel'}
                      required
                      value={draft.contact.value}
                      onChange={(event) => updateDraft('contact', { ...draft.contact, value: event.target.value })}
                    />
                  </label>
                )}
                <label>Message for Michael and Larissa (optional)
                  <textarea value={draft.message}
                    onChange={(event) => updateDraft('message', event.target.value)} />
                </label>
              </>
            )}

            {step === 3 && <RsvpSummary response={draft} />}
            {error && <p className="rsvp-error" role="alert">{error}</p>}
            <div className="rsvp-actions">
              {step > 0 && <button type="button" onClick={() => goTo(step - 1)}>Back</button>}
              <button type="submit">{step === 3 ? 'Submit mock RSVP' : 'Continue'}</button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
