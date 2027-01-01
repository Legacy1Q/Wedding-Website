import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { RsvpProgress } from '../components/RsvpProgress'
import { rsvpIsClosed, prepareRsvpSubmission } from './submission'
import type { Adult, RsvpDraft } from './submission'
import { RsvpSummary } from './RsvpSummary'
import { liveRsvpEnabled, liveRsvpIsConfigured, submitLiveRsvp } from './liveSubmission'
import { TurnstileChallenge } from './TurnstileChallenge'

const emptyAdult: Adult = { firstName: '', lastName: '', attendance: '', dietary: '' }
const headings = ['Guest Information', 'Children', 'Contact Information', 'Review RSVP', 'Thank you for responding'] as const
const previewRsvp = import.meta.env.DEV && !liveRsvpEnabled

export function RsvpForm() {
  const [available] = useState(() => previewRsvp || (liveRsvpEnabled && liveRsvpIsConfigured()))
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<RsvpDraft>({
    adults: [emptyAdult],
    invitedChildren: 0,
    attendingChildren: 0,
    childrenDietary: '',
    contact: { method: '', value: '' },
    message: '',
  })
  const [response, setResponse] = useState<RsvpDraft>()
  const [receipt, setReceipt] = useState<string>()
  const [submitting, setSubmitting] = useState(false)
  const [challengeToken, setChallengeToken] = useState<string | null>(null)
  const [challengeAttempt, setChallengeAttempt] = useState(0)
  const submissionInFlight = useRef(false)
  const requestId = useRef<string | null>(null)
  const [closed, setClosed] = useState(rsvpIsClosed)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const changedStep = useRef(false)
  const stepContent = useRef<HTMLDivElement>(null)
  const stepAnimation = useRef<Animation | null>(null)
  const removingAdult = useRef<Animation | null>(null)

  useLayoutEffect(() => () => {
    stepAnimation.current?.cancel()
    removingAdult.current?.cancel()
  }, [])

  useLayoutEffect(() => {
    if (changedStep.current) heading.current?.focus()
  }, [step, closed])

  function goTo(nextStep: number) {
    if (stepAnimation.current || removingAdult.current) return

    function showStep() {
      changedStep.current = true
      setError('')
      setChallengeToken(null)
      setStep(nextStep)
    }

    const panel = stepContent.current
    if (!panel?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      showStep()
      return
    }

    const animation = panel.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 110,
      easing: 'ease-in',
      fill: 'forwards',
    })
    stepAnimation.current = animation
    void animation.finished.then(() => {
      stepAnimation.current = null
      showStep()
    }, () => { stepAnimation.current = null })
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
    if (stepAnimation.current || removingAdult.current || count < 1 || count > 50) return

    function resize() {
      setDraft((current) => ({
        ...current,
        adults: Array.from({ length: count }, (_, index) => current.adults[index] ?? emptyAdult),
      }))
    }

    const lastCard = stepContent.current?.querySelector<HTMLElement>('.rsvp-adult:last-of-type')
    if (count >= draft.adults.length || !lastCard?.animate
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resize()
      return
    }

    const animation = lastCard.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], {
      duration: 130,
      easing: 'ease-in',
      fill: 'forwards',
    })
    removingAdult.current = animation
    void animation.finished.then(() => {
      removingAdult.current = null
      resize()
    }, () => { removingAdult.current = null })
  }

  function checkOpen() {
    if (!rsvpIsClosed()) return true
    changedStep.current = true
    setClosed(true)
    return false
  }

  async function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submissionInFlight.current || stepAnimation.current || removingAdult.current || !checkOpen()) return

    if (step === 3) {
      const reviewed = prepareRsvpSubmission(draft)
      if (liveRsvpEnabled) {
        if (!challengeToken) return
        submissionInFlight.current = true
        setSubmitting(true)
        setError('')
        try {
          requestId.current ??= crypto.randomUUID()
          setReceipt(await submitLiveRsvp(reviewed, requestId.current, challengeToken))
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : 'We couldn’t confirm receipt.')
          setChallengeToken(null)
          setChallengeAttempt((previous) => previous + 1)
          return
        } finally {
          submissionInFlight.current = false
          setSubmitting(false)
        }
      }
      setResponse(reviewed)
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
        <p>Please <a href="#wedding-contacts">contact Michael or Larissa</a> if you need help.</p>
      </section>
    )
  }

  if (!available) {
    return (
      <section className="rsvp-panel rsvp-invitation" aria-labelledby="rsvp-unavailable">
        <h2 id="rsvp-unavailable">Online RSVPs are currently unavailable</h2>
        <p>Please <a href="#wedding-contacts">contact Michael or Larissa</a> to send your response.</p>
      </section>
    )
  }

  return (
    <section className="rsvp-panel" aria-labelledby="rsvp-step-title">
      <RsvpProgress currentStep={step} />
      <div className="rsvp-invitation">
        <div key={step} className="rsvp-step" ref={stepContent}>
          {step === 4 && response && (
            <span className={`rsvp-confirmation-mark${response.adults.some((adult) => adult.attendance === 'accepted') || response.attendingChildren > 0 ? ' rsvp-confirmation-mark--attending' : ''}`} aria-hidden="true">✓</span>
          )}
          <h2 id="rsvp-step-title" ref={heading} tabIndex={-1}>{headings[step]}</h2>
          {import.meta.env.DEV && (
            <p className="rsvp-demo">
              {previewRsvp
                ? 'Preview only. Use sample information. Responses and emails are simulated.'
                : 'Development test. Use fictional guest information.'}
            </p>
          )}

          {step === 4 && response ? (
            <>
              <RsvpSummary response={response} />
              <div className="rsvp-detail-card rsvp-confirmation-note">
                {receipt ? (
                  <>
                    <p>We received your RSVP.</p>
                    <p>Please <a href="#wedding-contacts">contact Michael or Larissa</a> if you need to make a change.</p>
                  </>
                ) : (
                  <>
                    {response.contact.method === 'email' && <p>No confirmation email was sent.</p>}
                    <p>You can edit this mock response here before the deadline while this page remains open.</p>
                  </>
                )}
              </div>
              <div className="rsvp-actions">
                {!receipt && <button type="button" onClick={() => { if (checkOpen()) goTo(0) }}>Modify RSVP</button>}
                <Link to="/">Return to Homepage</Link>
              </div>
            </>
          ) : (
            <form className="rsvp-form" onSubmit={advance} aria-busy={submitting}>
              {step === 0 && (
                <>
                  <div className="rsvp-counter" role="group" aria-labelledby="rsvp-adult-count">
                    <span id="rsvp-adult-count">Number of adults <small>(age 18 or older)</small></span>
                    <div className="rsvp-counter-controls">
                      <button type="button" aria-label="Remove one adult" disabled={draft.adults.length === 1}
                        onClick={() => changeAdultCount(draft.adults.length - 1)}>−</button>
                      <output aria-live="polite">{draft.adults.length}</output>
                      <button type="button" aria-label="Add one adult" disabled={draft.adults.length === 50}
                        onClick={() => changeAdultCount(draft.adults.length + 1)}>+</button>
                    </div>
                  </div>
                  {draft.adults.map((adult, index) => (
                    <fieldset key={index} className="rsvp-adult">
                      <legend><span className="rsvp-person-icon" aria-hidden="true" />Adult {index + 1}</legend>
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
                      <div className="rsvp-attendance" role="group" aria-labelledby={`attendance-${index}`}>
                        <span id={`attendance-${index}`}>Attendance</span>
                        <div className="rsvp-field-pair">
                          {([
                            { value: 'accepted', label: 'Joyfully Accepts', icon: '✓' },
                            { value: 'declined', label: 'Regretfully Declines', icon: '—' },
                          ] as const).map(({ value, label, icon }) => (
                            <label className="rsvp-choice" key={value}>
                              <input type="radio" name={`adult-${index}-attendance`} value={value} required
                                checked={adult.attendance === value}
                                onChange={() => updateAdult(index, 'attendance', value)} />
                              <span><span aria-hidden="true">{icon}</span>{label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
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
                    {([
                      { key: 'invitedChildren', label: 'Invited children (under 18)' },
                      { key: 'attendingChildren', label: 'Children attending', max: draft.invitedChildren },
                    ] as const).map(({ key, label, ...limits }) => {
                      const max = 'max' in limits ? limits.max : undefined
                      const count = draft[key]
                      return (
                        <div className="rsvp-counter rsvp-child-counter" key={key} role="group" aria-labelledby={key}>
                          <label htmlFor={`${key}-count`} id={key}>{label}</label>
                          <div className="rsvp-counter-controls">
                            <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={count <= 0}
                              onClick={() => updateDraft(key, Math.max(0, count - 1))}>−</button>
                            <input id={`${key}-count`} type="number" min="0" max={max} step="1" required
                              value={count} onChange={(event) => updateDraft(key, Number(event.target.value))} />
                            <button type="button" aria-label={`Increase ${label.toLowerCase()}`}
                              disabled={max !== undefined && count >= max}
                              onClick={() => updateDraft(key, count + 1)}>+</button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  {draft.attendingChildren > 0 && (
                    <label className="rsvp-detail-card">Children’s dietary restrictions or allergies (optional)
                      <textarea value={draft.childrenDietary}
                        onChange={(event) => updateDraft('childrenDietary', event.target.value)} />
                    </label>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <fieldset className="rsvp-detail-card">
                    <legend>Contact method</legend>
                    <div className="rsvp-field-pair">
                      {([
                        { method: 'email', label: 'Email', icon: '✉' },
                        { method: 'phone', label: 'Phone', icon: '☎' },
                      ] as const).map(({ method, label, icon }) => (
                        <label className="rsvp-choice" key={method}>
                          <input type="radio" name="contact-method" value={method} required
                            checked={draft.contact.method === method}
                            onChange={() => {
                              setError('')
                              updateDraft('contact', { method, value: '' })
                            }} />
                          <span><span aria-hidden="true">{icon}</span>{label}</span>
                        </label>
                      ))}
                    </div>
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
                  </fieldset>
                  <label className="rsvp-detail-card">Message for Michael and Larissa (optional)
                    <textarea value={draft.message}
                      onChange={(event) => updateDraft('message', event.target.value)} />
                  </label>
                </>
              )}

              {step === 3 && <RsvpSummary response={draft} />}
              {step === 3 && liveRsvpEnabled && (
                <TurnstileChallenge key={challengeAttempt} onToken={setChallengeToken} />
              )}
              {submitting && <p role="status">Saving your RSVP…</p>}
              {error && <p className="rsvp-error" role="alert">{error}</p>}
              <div className="rsvp-actions">
                {step > 0 && <button type="button" disabled={submitting} onClick={() => goTo(step - 1)}>Back</button>}
                <button type="submit" disabled={submitting || (step === 3 && liveRsvpEnabled && !challengeToken)}>
                  {step !== 3 ? 'Continue' : submitting ? 'Submitting…' : liveRsvpEnabled ? 'Submit RSVP' : 'Submit mock RSVP'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
