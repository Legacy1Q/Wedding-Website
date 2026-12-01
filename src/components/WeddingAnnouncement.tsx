import { wedding } from '../content/wedding'
import engagement from '../assets/engagement.jpg'

const engagementPhotos = import.meta.glob<string>(
  '../assets/engagement.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)
const engagementPhoto = Object.values(engagementPhotos)[0]

export function WeddingAnnouncement() {
  const { groom, bride, date, venue } = wedding

  return (
    <section className="announcement" aria-labelledby="announcement-date">
      <div className="announcement-frame">
        {engagementPhoto && (
          <img
            className="announcement-photo"
            src={engagementPhoto}
            alt={`Engagement portrait of ${groom} and ${bride}`}
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="announcement-details">
          <h2 id="announcement-date">
            <time dateTime={date.iso}>{date.label}</time>
          </h2>
          <p>{venue}</p>
        </div>
      </div>
    </section>
  )
}
