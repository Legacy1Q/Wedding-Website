import { useEffect, useRef } from 'react'
import { wedding, weddingEvents } from '../content/wedding'

const engagementPhotos = import.meta.glob<string>(
  '../assets/engagement.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)
const engagementPhoto = Object.values(engagementPhotos)[0]

export function WeddingAnnouncement() {
  const { groom, bride, date } = wedding
  const photoRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const photo = photoRef.current
    if (!photo || !('IntersectionObserver' in window)) return

    photo.classList.add('announcement-photo-pending')

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.12) return
      observer.disconnect()
      photo.classList.remove('announcement-photo-pending')
    }, { threshold: 0.12 })

    observer.observe(photo)
    return () => {
      observer.disconnect()
      photo.classList.remove('announcement-photo-pending')
    }
  }, [])

  return (
    <section className="announcement" aria-labelledby="wedding-day-heading">
      <div className="announcement-frame">
        {engagementPhoto && (
          <img
            ref={photoRef}
            className="announcement-photo"
            src={engagementPhoto}
            alt={`Engagement portrait of ${groom} and ${bride}`}
            decoding="async"
          />
        )}
      </div>
      <div className="announcement-details">
        <h2 id="wedding-day-heading">Wedding Day</h2>
        <p><time dateTime={date.iso}>{date.label}</time></p>
        <div className="wedding-events">
          {weddingEvents.map(({ title, venue, address, time, musicStarts }) => (
            <div className="wedding-event" key={title}>
              <h3>{title}</h3>
              {time && <p><strong><time dateTime={time.iso}>{time.label}</time></strong></p>}
              {musicStarts && <p>Please arrive at <time dateTime={musicStarts.iso}>{musicStarts.label}</time> for music.</p>}
              <p>{venue}{address && <><br />{address}</>}</p>
              {address && (
                <a href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(venue + ', ' + address)}
                  aria-label={`Get directions to ${venue}`}>
                  Get directions
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
