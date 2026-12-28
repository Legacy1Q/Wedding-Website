import { useEffect, useRef } from 'react'
import type { TimelineChapter } from '../../content/ourStory'
import { StoryChapterHeading } from './StoryChapterHeading'
import { StoryGallery } from './StoryGallery'
import { StoryMemoryCard } from './StoryMemoryCard'

export type NumberedTimelineChapter = TimelineChapter & { number: string }

export function StoryTimeline({ chapters, startIndex }: { chapters: readonly NumberedTimelineChapter[]; startIndex: number }) {
  const timeline = useRef<HTMLDivElement>(null)
  const memoryPositions = new Map(chapters.flatMap(({ id, memories }) =>
    memories.map((memory) => `${id}:${memory.id}`)).map((key, index) => [key, startIndex + index]))

  useEffect(() => {
    const journey = timeline.current
    if (!journey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const bounds = journey.getBoundingClientRect()
        const progress = Math.min(1, Math.max(0, (window.innerHeight * .72 - bounds.top) / bounds.height))
        journey.style.setProperty('--timeline-progress', String(progress))
      })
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

  return (
    <div className="story-timeline" ref={timeline}>
      {chapters.map(({ id, number, title, background, introduction, memories, chapterPhotos, status }, index) => (
        <section key={id} className="story-timeline-chapter story-section"
          data-surface={background ?? (index % 2 === 0 ? 'ivory' : 'seafoam')} aria-labelledby={id}>
          <StoryChapterHeading id={id} number={number} title={title} introduction={introduction} draft={status === 'draft'} />
          <ol className="story-memories" role="list">
            {memories.map((memory) => (
              <li className="story-milestone" data-side={(memoryPositions.get(`${id}:${memory.id}`) ?? 0) % 2 ? 'right' : 'left'}
                key={memory.id} data-story-reveal>
                <StoryMemoryCard memory={memory} />
              </li>
            ))}
          </ol>
          {!!chapterPhotos?.length && (
            <div className="story-chapter-photos"><StoryGallery photos={chapterPhotos} /></div>
          )}
        </section>
      ))}
    </div>
  )
}
