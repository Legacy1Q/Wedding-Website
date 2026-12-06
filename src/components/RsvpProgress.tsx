const steps = [
  'Guest Information',
  'Children',
  'Contact',
  'Review',
  'Confirmation',
] as const

export function RsvpProgress({ currentStep }: { currentStep: number }) {
  return (
    <ol className="rsvp-progress" aria-label="RSVP steps">
      {steps.map((label, index) => (
        <li key={label} aria-current={index === currentStep ? 'step' : undefined}
          data-complete={index < currentStep ? 'true' : undefined}>
          <span className="rsvp-progress-marker" aria-hidden="true">{index < currentStep ? '✓' : index + 1}</span>
          <span>{label}{index < currentStep && <span className="rsvp-visually-hidden"> (completed)</span>}</span>
        </li>
      ))}
    </ol>
  )
}
