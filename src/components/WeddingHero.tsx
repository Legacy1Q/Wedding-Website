import sunrise from '../assets/sunrise.jpg'
import { wedding } from '../content/wedding'

const photos = import.meta.glob<string>(
  '../assets/hero-background.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)
const customPhoto = Object.values(photos)[0]

export function WeddingHero() {
  const { groom, bride, date, scripture } = wedding

  return (
    <section className="hero" aria-labelledby="wedding-title">
      <img
        className="hero-photo"
        src={customPhoto ?? sunrise}
        alt=""
        width={customPhoto ? undefined : 1536}
        height={customPhoto ? undefined : 1024}
        fetchPriority="high"
      />
      <div className="hero-content">
        <span className="hero-cross" aria-hidden="true" />
        <h1 id="wedding-title">{groom} <span>&</span> {bride}</h1>
        <figure className="scripture">
          <blockquote>“{scripture.verse}”</blockquote>
          <figcaption>{scripture.reference}</figcaption>
        </figure>
        <div className="hero-date">
          <time dateTime={date.iso}>{date.label}</time>
        </div>
      </div>
    </section>
  )
}
