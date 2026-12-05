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
        <li key={label} aria-current={index === currentStep ? 'step' : undefined}>
          <span aria-hidden="true">{index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  )
}
