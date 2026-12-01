import { useEffect, useRef } from 'react'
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

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        photo.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 280,
          easing: 'ease-out',
        })
      }
    })

    observer.observe(photo)
    return () => observer.disconnect()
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
