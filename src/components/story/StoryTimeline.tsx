import { useStoryTimelineProgress } from '../../lib/useStoryTimelineProgress'
import type { TimelineChapter } from '../../content/ourStory'
import { StoryChapterHeading } from './StoryChapterHeading'
import { StoryGallery } from './StoryGallery'
import { StoryMemoryCard } from './StoryMemoryCard'

export type NumberedTimelineChapter = TimelineChapter & { number: string }

export function StoryTimeline({ chapters, startIndex }: { chapters: readonly NumberedTimelineChapter[]; startIndex: number }) {
  const timeline = useStoryTimelineProgress<HTMLDivElement>()
  const memoryPositions = new Map(chapters.flatMap(({ id, memories }) =>
    memories.map((memory) => `${id}:${memory.id}`)).map((key, index) => [key, startIndex + index]))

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
