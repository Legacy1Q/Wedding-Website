import { Link } from 'react-router-dom'
import { ourStory } from '../content/ourStory'
import { wedding } from '../content/wedding'
import './ourStory.css'

export function OurStoryPage() {
  return (
    <div className="our-story">
      <section className="story-hero" aria-labelledby="our-story-title">
        <h1 id="our-story-title">Our Story</h1>
        <p>{ourStory.subtitle}</p>
      </section>

      {ourStory.chapters.map(({ id, title, placeholder }) => (
        <section
          key={id}
          className={`story-chapter story-chapter--${id}`}
          aria-labelledby={id}
        >
          <h2 id={id}>{title}</h2>
          <p>{placeholder}</p>
        </section>
      ))}

      <section className="story-closing" aria-labelledby="next-chapter">
        <h2 id="next-chapter">Our Next Chapter</h2>
        <p><time dateTime={wedding.date.iso}>{wedding.date.label}</time></p>
        <p>{ourStory.closing}</p>
        <div className="story-actions">
          <Link to="/rsvp">RSVP</Link>
          <Link to="/">Return to Homepage</Link>
        </div>
      </section>
    </div>
  )
}
