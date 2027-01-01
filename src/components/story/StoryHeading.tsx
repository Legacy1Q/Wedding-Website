export function StoryHeading({ id, number, title, draft, introduction }: {
  id: string
  number?: string
  title: string
  draft?: boolean
  introduction?: readonly string[]
}) {
  const Heading = number ? 'h3' : 'h2'

  return (
    <header className="story-heading" data-story-reveal>
      <Heading id={id}>
        {number && <span className="story-kicker">Part {number}{draft && ' · Draft'} </span>}
        {title}
      </Heading>
      <span className="story-divider" aria-hidden="true">◇</span>
      {introduction?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </header>
  )
}
