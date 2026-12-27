import { Link } from 'react-router-dom'
import { StoryChapterHeading } from '../components/story/StoryChapterHeading'
import { StoryGallery } from '../components/story/StoryGallery'
import { StoryQuotation } from '../components/story/StoryMemoryCard'
import { StoryDate, StoryPicture } from '../components/story/StoryPicture'
import { StoryTimeline } from '../components/story/StoryTimeline'
import type { NumberedTimelineChapter } from '../components/story/StoryTimeline'
import { ourStory, showPerspective, storySections } from '../content/ourStory'
import { wedding } from '../content/wedding'
import { useScrollReveal } from '../lib/useScrollReveal'
import './ourStory.css'

type NumberedSection = ReturnType<typeof storySections>[number]
type FeatureSection = Exclude<NumberedSection, { type: 'timeline' }>

type TimelineBlock = { chapters: NumberedTimelineChapter[]; startIndex: number }

function storyBlocks(sections: readonly NumberedSection[]) {
  const blocks: (TimelineBlock | FeatureSection)[] = []
  let memoryCount = 0

  for (const section of sections) {
    if (section.type === 'timeline') {
      const last = blocks.at(-1)
      if (last && 'chapters' in last) last.chapters.push(section)
      else blocks.push({ chapters: [section], startIndex: memoryCount })
      memoryCount += section.memories.length
    } else {
      blocks.push(section)
    }
  }
  return blocks
}

function StoryFeature({ section, preview }: { section: FeatureSection; preview: boolean }) {
  const { id, number, title, introduction, status, background } = section
  const heading = <StoryChapterHeading id={id} number={number || undefined} title={title}
    introduction={introduction} draft={status === 'draft'} />
  const surface = background === 'seafoam' ? ' story-seafoam' : ''

  switch (section.type) {
    case 'faith':
      return (
        <section className="story-section story-dark" aria-labelledby={id}>
          {section.backdrop && <img className="story-background" src={section.backdrop.src} alt="" loading="lazy" decoding="async" />}
          <div className="story-centered">
            {heading}
            <div data-story-reveal>
              {section.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              {section.scriptures?.map((quote, index) => <StoryQuotation className="story-scripture" quote={quote} key={index} />)}
            </div>
            {!!section.photos?.length && (
              <div className="story-feature-photos" data-story-reveal>
                {section.photos.map((photo, index) => <StoryPicture photo={photo} key={index} />)}
              </div>
            )}
          </div>
        </section>
      )
    case 'proposal':
      return (
        <section className={`story-section${surface}`} aria-labelledby={id}>
          {heading}
          {(section.date || section.location) && (
            <p className="story-location">
              {section.date && <StoryDate date={section.date} />}
              {section.date && section.location && ' · '}{section.location}
            </p>
          )}
          {!!section.photos?.length && (
            <div className="story-proposal-photo story-feature-photos" data-story-reveal>
              {section.photos.map((photo, index) => <StoryPicture photo={photo} key={index} />)}
            </div>
          )}
          <div className="story-perspectives">
            {(['his', 'her'] as const).map((side) => {
              const perspective = section.perspectives[side]
              if (!perspective || !showPerspective(perspective, preview)) return null
              return (
                <article key={side} data-perspective={side} data-story-reveal>
                  <h3>{perspective.title}</h3>
                  {perspective.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                  {perspective.photos?.map((photo, index) => <StoryPicture photo={photo} key={index} />)}
                  {perspective.signature && <p className="story-signature">{perspective.signature}</p>}
                </article>
              )
            })}
          </div>
        </section>
      )
    case 'gallery':
      return (
        <section className={`story-section${surface}`} aria-labelledby={id}>
          {heading}
          <StoryGallery photos={section.photos} />
        </section>
      )
    case 'closing':
      return (
        <section className="story-section story-closing" aria-labelledby={id}>
          <img className="story-background" src={section.photo.src} alt="" loading="lazy" decoding="async" data-story-reveal />
          <div className="story-centered">
            {heading}
            <div className="story-closing-copy" data-story-reveal>
              <p><time dateTime={wedding.date.iso}>{wedding.date.label}</time></p>
              <p>{section.message}</p>
              <div className="story-actions">
                <Link to="/rsvp">RSVP</Link>
                <Link to="/">Return to Homepage</Link>
              </div>
            </div>
          </div>
        </section>
      )
  }
}

export function OurStoryPage() {
  const page = useScrollReveal('[data-story-reveal]', 'story-revealed')
  const preview = import.meta.env.DEV && new URLSearchParams(window.location.search).has('preview')
  const blocks = storyBlocks(storySections(ourStory.sections, preview))
  const { hero } = ourStory

  return (
    <div className="our-story" ref={page}>
      <section className="story-hero inner-page-hero" aria-labelledby="our-story-title">
        <img className="story-background" src={hero.photo.src} alt="" fetchPriority="high" />
        <div className="story-hero-copy">
          <p className="story-monogram">{hero.names}</p>
          <h1 id="our-story-title">Our Story</h1>
          <p>{hero.subtitle}</p>
          <span className="story-divider" aria-hidden="true">◇</span>
        </div>
      </section>

      {blocks.map((block) => 'chapters' in block
        ? <StoryTimeline key={block.chapters[0].id} chapters={block.chapters} startIndex={block.startIndex} />
        : <StoryFeature key={block.id} section={block} preview={preview} />)}
    </div>
  )
}
