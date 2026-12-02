import { useEffect, useRef } from 'react'
import { WeddingCountdown } from './WeddingCountdown'
import { wedding } from '../content/wedding'

const engagementPhotos = import.meta.glob<string>(
  '../assets/engagement.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)
const engagementPhoto = Object.values(engagementPhotos)[0]

export function WeddingAnnouncement() {
  const { groom, bride, date, venue } = wedding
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
    <section className="announcement" aria-labelledby="announcement-date">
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
        <div className="announcement-countdown">
          <WeddingCountdown target={wedding.countdownTarget} />
        </div>
      </div>
      <div className="announcement-details">
        <h2 id="announcement-date">
          <time dateTime={date.iso}>{date.label}</time>
        </h2>
        <p>{venue}</p>
      </div>
    </section>
  )
}
