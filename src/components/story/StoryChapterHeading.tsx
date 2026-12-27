export function StoryChapterHeading({ id, number, title, draft, introduction }: {
  id: string
  number?: string
  title: string
  draft?: boolean
  introduction?: readonly string[]
}) {
  return (
    <header className="story-heading" data-story-reveal>
      {number && <p className="story-kicker">Chapter {number}{draft && ' · Draft'}</p>}
      <h2 id={id}>{title}</h2>
      <span className="story-divider" aria-hidden="true">◇</span>
      {introduction?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </header>
  )
}
