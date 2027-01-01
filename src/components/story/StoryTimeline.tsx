import type { NumberedStoryPart, StoryItem, StoryYear } from '../../content/ourStory'
import { useStoryTimelineProgress } from '../../lib/useStoryTimelineProgress'
import { StoryGallery } from './StoryGallery'
import { StoryHeading } from './StoryHeading'
import { StoryMemoryCard, StoryQuotation } from './StoryMemoryCard'
import { StoryFeaturedPhoto, StoryMemoryPhotos } from './StoryPhotoMemories'
import { StoryDate } from './StoryPicture'
import { StoryProposalPerspectives } from './StoryProposalPerspectives'

function StoryTimelineItem({ memory, preview }: { memory: StoryItem; preview: boolean }) {
  switch (memory.type) {
    case 'editorial-photo':
      return (
        <div className="story-milestone-card story-photo-milestone">
          <StoryMemoryPhotos photos={memory.photos} />
          {memory.date && <p className="story-kicker"><StoryDate date={memory.date} /></p>}
          {memory.location && <p className="story-location">{memory.location}</p>}
          {memory.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      )
    case 'gallery':
      return (
        <div className="story-timeline-gallery">
          <h4>{memory.title}</h4>
          {memory.date && <p className="story-kicker"><StoryDate date={memory.date} /></p>}
          {memory.location && <p className="story-location">{memory.location}</p>}
          {memory.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {memory.quotes?.map((quote, index) => <StoryQuotation quote={quote} key={index} className="story-memory-quote" />)}
          <StoryMemoryPhotos photos={memory.photos} />
        </div>
      )
    case 'featured':
      return <StoryFeaturedPhoto memory={memory} />
    case 'proposal': {
      const photos = memory.photos ?? []
      const galleryPhotos = memory.closingPhoto ? [...photos, memory.closingPhoto] : photos
      const galleryClass = memory.closingPhoto ? 'story-proposal-photo story-proposal-photo-with-finale' : 'story-proposal-photo'
      return (
        <div className="story-timeline-proposal">
          {(memory.date || memory.location) && (
            <p className="story-location">
              {memory.date && <StoryDate date={memory.date} />}
              {memory.date && memory.location && ' · '}{memory.location}
            </p>
          )}
          {memory.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {!!galleryPhotos.length && <StoryGallery photos={galleryPhotos} className={galleryClass} />}
          <StoryProposalPerspectives perspectives={memory.perspectives} preview={preview} />
        </div>
      )
    }
    default:
      return <StoryMemoryCard memory={memory} />
  }
}

type VisibleYear = Omit<StoryYear, 'parts'> & { parts: readonly NumberedStoryPart[] }

export function StoryTimeline({ years, preview }: { years: readonly VisibleYear[]; preview: boolean }) {
  const timeline = useStoryTimelineProgress<HTMLDivElement>()
  let ordinaryIndex = 0
  let partIndex = 0

  return (
    <div className="story-timeline" ref={timeline}>
      {years.map((year) => (
        <section key={year.id} className="story-year" aria-labelledby={year.id}>
          <div className="story-year-heading story-section">
            <StoryHeading id={year.id} title={year.label} />
          </div>
          {year.parts.map((part) => {
            const defaultSurface = partIndex++ % 2 === 0 ? 'ivory' : 'seafoam'
            return (
              <section key={part.id} className="story-timeline-part story-section"
                data-surface={part.background ?? defaultSurface} aria-labelledby={part.id}>
                <StoryHeading id={part.id} title={part.title} number={part.number}
                  introduction={part.introduction} draft={part.status === 'draft'} />
                <ol className="story-memories" role="list">
                  {part.memories.map((memory) => {
                    const wide = memory.type === 'gallery' || memory.type === 'featured' || memory.type === 'proposal'
                    const side = wide ? undefined : (ordinaryIndex++ % 2 ? 'right' : 'left')
                    return (
                      <li key={memory.id} id={memory.id} className="story-milestone"
                        data-side={side} data-layout={wide ? memory.type : undefined}
                        data-editorial={memory.type === 'editorial-photo' || undefined} data-story-reveal>
                        <StoryTimelineItem memory={memory} preview={preview} />
                      </li>
                    )
                  })}
                  {!!part.photos?.length && (
                    <li className="story-milestone" data-layout="gallery" data-story-reveal>
                      <div className="story-timeline-gallery" role="group" aria-label={part.title + ' photos'}>
                        <StoryMemoryPhotos photos={part.photos} />
                      </div>
                    </li>
                  )}
                </ol>
              </section>
            )
          })}
        </section>
      ))}
    </div>
  )
}
