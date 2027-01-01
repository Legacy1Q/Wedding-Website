import { Link } from 'react-router-dom'
import { StoryHeading } from '../components/story/StoryHeading'
import { StoryQuotation } from '../components/story/StoryMemoryCard'
import { StoryPicture } from '../components/story/StoryPicture'
import { StoryTimeline } from '../components/story/StoryTimeline'
import { ourStory, storyClosingSections, storyYears } from '../content/ourStory'
import type { StoryClosingSection } from '../content/ourStory'
import { wedding } from '../content/wedding'
import { useScrollReveal } from '../lib/useScrollReveal'
import './ourStory.css'

function StoryClosing({ section }: { section: StoryClosingSection }) {
  const { id, title, introduction } = section
  const heading = <StoryHeading id={id} title={title} introduction={introduction} />

  if (section.type === 'faith') {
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
  }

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

export function OurStoryPage() {
  const page = useScrollReveal('[data-story-reveal]', 'story-revealed')
  const preview = import.meta.env.DEV && new URLSearchParams(window.location.search).has('preview')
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

      <StoryTimeline years={storyYears(ourStory.years, preview)} preview={preview} />
      {storyClosingSections(ourStory.closingSections, preview).map((section) => (
        <StoryClosing key={section.id} section={section} />
      ))}
    </div>
  )
}
