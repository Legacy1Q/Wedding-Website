import type { CSSProperties } from 'react'
import type { StoryPhotoMilestone } from '../../content/growingTogether'
import { useStoryTimelineProgress } from '../../lib/useStoryTimelineProgress'
import { StoryDate } from './StoryPicture'
import { StoryGallery } from './StoryGallery'
import '../../pages/growingTogether.css'

function PhotoButton({ photo, onOpen }: {
  photo: StoryPhotoMilestone
  onOpen: (button: HTMLButtonElement) => void
}) {
  const { lettering, framing } = photo
  const frameStyle = {
    '--chapter-vi-ratio': framing?.ratio ?? (photo.width + ' / ' + photo.height),
    '--chapter-vi-object-position': framing?.position ?? 'center',
    '--chapter-vi-letter-inset': lettering?.inset ?? '6%',
    '--chapter-vi-letter-top': lettering?.top ?? '6%',
    '--chapter-vi-letter-size': lettering?.size ?? '12cqw',
  } as CSSProperties

  return (
    <button type="button" className="chapter-vi-photo" style={frameStyle}
      aria-label={'Enlarge photo: ' + photo.caption + ' — ' + photo.alt}
      onClick={(event) => onOpen(event.currentTarget)}>
      <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
        srcSet={photo.smallSource ? photo.smallSource + ' 800w, ' + photo.src + ' ' + photo.width + 'w' : undefined}
        sizes={photo.smallSource ? '(max-width: 800px) 92vw, 68rem' : undefined}
        loading="lazy" decoding="async" />
      {lettering && (
        <>
          <span className="chapter-vi-lettering" data-anchor={lettering.anchor ?? 'left'} aria-hidden="true">
            {lettering.lines.map((line) => <span key={line}>{line}</span>)}
          </span>
          {lettering.foreground && (
            <span className="chapter-vi-foreground" aria-hidden="true"
              style={{ backgroundImage: 'url("' + lettering.foreground + '")' }} />
          )}
        </>
      )}
    </button>
  )
}

export function StoryPhotoTimeline({ photos }: { photos: readonly StoryPhotoMilestone[] }) {
  const timeline = useStoryTimelineProgress<HTMLOListElement>()
  const featured = photos.find((photo) => photo.featured)
  const memories = photos.filter((photo) => photo !== featured).sort((first, second) => first.order - second.order)
  const displayPhotos = featured ? [...memories, featured] : memories

  return (
    <div className="chapter-vi-journey">
      <StoryGallery photos={displayPhotos} lightboxClass="chapter-vi-lightbox" renderPhotos={(openPhoto) => (
        <>
          <ol className="chapter-vi-milestones" role="list" ref={timeline}>
            {memories.map((photo, index) => (
              <li className="chapter-vi-milestone" key={photo.id} data-story-reveal
                data-side={index % 2 === 0 ? 'left' : 'right'}
                data-screenshot={photo.screenshot ? true : undefined}
                style={{ '--chapter-vi-row': Math.floor(index / 2) + 1 } as CSSProperties}>
                <figure>
                  {photo.screenshot && <figcaption className="chapter-vi-photo-caption">{photo.caption}</figcaption>}
                  <PhotoButton photo={photo} onOpen={(button) => openPhoto(index, button)} />
                  {!photo.screenshot && (
                    <figcaption className={photo.lettering ? 'chapter-vi-sr-only' : 'chapter-vi-photo-caption'}>
                      {photo.caption}
                      {photo.displayDate && <> · <StoryDate date={photo.displayDate} /></>}
                    </figcaption>
                  )}
                </figure>
              </li>
            ))}
          </ol>
          {featured && (
            <div className="chapter-vi-finale">
              <div className="chapter-vi-heart" aria-hidden="true">♥</div>
              <figure data-story-reveal>
                <PhotoButton photo={featured} onOpen={(button) => openPhoto(memories.length, button)} />
                <figcaption className="chapter-vi-finale-caption">
                  <span className="chapter-vi-sr-only">{featured.caption}</span>
                  {featured.displayDate && <StoryDate date={featured.displayDate} />}
                </figcaption>
              </figure>
            </div>
          )}
        </>
      )} />
    </div>
  )
}
