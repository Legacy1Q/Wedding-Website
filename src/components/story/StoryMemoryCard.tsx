import type { StoryMemory, StoryQuote } from '../../content/ourStory'
import { StoryDate, StoryPicture } from './StoryPicture'

export function StoryQuotation({ quote, className }: { quote: StoryQuote; className: string }) {
  return (
    <figure className={className}>
      <blockquote>“{quote.text}”</blockquote>
      {(quote.speaker || quote.reference) && (
        <figcaption>{[quote.speaker, quote.reference].filter(Boolean).join(' · ')}</figcaption>
      )}
    </figure>
  )
}

export function StoryMemoryCard({ memory }: { memory: StoryMemory }) {
  const { date, paragraphs, photos, quotes, location, title, type } = memory

  return (
    <article className="story-milestone-card" data-memory-type={type}>
      {date && <p className="story-kicker"><StoryDate date={date} /></p>}
      <h4>{title}</h4>
      {location && <p className="story-location">{location}</p>}
      {memory.status === 'draft' && <p className="story-kicker story-draft-status">Draft memory</p>}
      {paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {quotes?.map((quote, index) => <StoryQuotation key={index} quote={quote} className="story-memory-quote" />)}
      {!!photos?.length && (
        <div className="story-memory-photos">
          {photos.map((photo, index) => <StoryPicture key={index} photo={photo} />)}
        </div>
      )}
    </article>
  )
}
