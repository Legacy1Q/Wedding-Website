import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { StoryGallery } from '../components/story/StoryGallery'
import { StoryDate, StoryPicture } from '../components/story/StoryPicture'
import { StoryTimeline } from '../components/story/StoryTimeline'
import { ourStory } from '../content/ourStory'
import { wedding } from '../content/wedding'
import './ourStory.css'

function ChapterHeading({ id, number, title }: { id: string; number?: string; title: string }) {
  return (
    <div className="story-heading">
      {number && <p className="story-kicker">Chapter {number}</p>}
      <h2 id={id}>{title}</h2>
      <span className="story-divider" aria-hidden="true">◇</span>
    </div>
  )
}

function Paragraphs({ paragraphs }: { paragraphs: readonly string[] }) {
  return <>{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</>
}

export function OurStoryPage() {
  const page = useRef<HTMLDivElement>(null)
  const { hero, meeting, timeline, faith, proposal, gallery, closing } = ourStory

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add('story-revealed')
        observer.unobserve(target)
      }
    }, { threshold: 0.1 })

    page.current?.querySelectorAll('[data-story-reveal]').forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="our-story" ref={page}>
      <section className="story-hero inner-page-hero" aria-labelledby="our-story-title">
        <img className="story-background" src={hero.photo.src} alt="" fetchPriority="high" />
        <div className="story-hero-copy">
          <span className="story-monogram" aria-hidden="true">{wedding.groom[0]} &amp; {wedding.bride[0]}</span>
          <h1 id="our-story-title">Our Story</h1>
          <p>{hero.subtitle}</p>
        </div>
      </section>

      {meeting.enabled && (
        <section className="story-section story-meeting" aria-labelledby="how-we-met">
          <div className="story-split">
            <div className="story-meeting-photo" data-story-reveal><StoryPicture photo={meeting.photo} /></div>
            <div className="story-meeting-copy" data-story-reveal>
              <ChapterHeading id="how-we-met" number="I" title={meeting.title} />
              <Paragraphs paragraphs={meeting.paragraphs} />
            </div>
          </div>
        </section>
      )}

      {timeline.enabled && (
        <section className="story-section story-seafoam" aria-labelledby="relationship-timeline">
          <ChapterHeading id="relationship-timeline" number="II" title={timeline.title} />
          <StoryTimeline milestones={timeline.milestones} />
        </section>
      )}

      {faith.enabled && (
        <section className="story-section story-dark" aria-labelledby="faith">
          <div className="story-centered" data-story-reveal>
            <ChapterHeading id="faith" number="III" title={faith.title} />
            <figure className="story-scripture">
              <blockquote>“{faith.verse}”</blockquote>
              <figcaption>{faith.reference}</figcaption>
            </figure>
            <Paragraphs paragraphs={faith.paragraphs} />
          </div>
        </section>
      )}

      {proposal.enabled && (
        <section className="story-section" aria-labelledby="proposal">
          <ChapterHeading id="proposal" number="IV" title={proposal.title} />
          {(proposal.date || proposal.location) && (
            <p className="story-location">
              {proposal.date && <StoryDate date={proposal.date} />}
              {proposal.date && proposal.location && ' · '}{proposal.location}
            </p>
          )}
          <div className="story-proposal-photo" data-story-reveal><StoryPicture photo={proposal.photo} /></div>
          <div className="story-perspectives">
            {proposal.perspectives.map((perspective) => (
              <article key={perspective.title} data-story-reveal>
                {perspective.photo && <StoryPicture photo={perspective.photo} />}
                <h3>{perspective.title}</h3>
                <Paragraphs paragraphs={perspective.paragraphs} />
              </article>
            ))}
          </div>
        </section>
      )}

      {gallery.enabled && (
        <section className="story-section story-seafoam" aria-labelledby="gallery">
          <ChapterHeading id="gallery" title={gallery.title} />
          <StoryGallery photos={gallery.photos} />
        </section>
      )}

      <section className="story-section story-closing" aria-labelledby="next-chapter">
        <img className="story-background" src={closing.photo.src} alt="" loading="lazy" decoding="async" data-story-reveal />
        <div className="story-centered" data-story-reveal>
          <ChapterHeading id="next-chapter" number="V" title="Our Next Chapter" />
          <p><time dateTime={wedding.date.iso}>{wedding.date.label}</time></p>
          <p>{closing.message}</p>
          <div className="story-actions">
            <Link to="/rsvp">RSVP</Link>
            <Link to="/">Return to Homepage</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
