import { useEffect, useRef } from 'react'
import type { StoryMilestone } from '../../content/ourStory'
import { StoryPicture, StoryDate } from './StoryPicture'

function Milestone({ event }: { event: StoryMilestone }) {
  return (
    <li className="story-milestone" data-story-reveal>
      <article className="story-milestone-card">
        {event.photo && <StoryPicture photo={event.photo} />}
        {event.date && <p className="story-kicker"><StoryDate date={event.date} /></p>}
        <h3>{event.title}</h3>
        {event.location && <p className="story-location">{event.location}</p>}
        <p>{event.description}</p>
      </article>
    </li>
  )
}

export function StoryTimeline({ milestones }: { milestones: readonly StoryMilestone[] }) {
  const timeline = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = timeline.current
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    function update() {
      frame = 0
      if (!list) return
      const bounds = list.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, (window.innerHeight * .72 - bounds.top) / bounds.height))
      list.style.setProperty('--timeline-progress', String(progress))
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  if (!milestones.length) return <p>Relationship milestones are coming soon.</p>

  return (
    <ol className="story-timeline" ref={timeline}>
      {milestones.map((event) => <Milestone key={event.id} event={event} />)}
    </ol>
  )
}
