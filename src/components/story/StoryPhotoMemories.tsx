import type { CSSProperties } from 'react'
import type { StoryPhoto, StoryFeaturedMemory } from '../../content/ourStory'
import { StoryDate } from './StoryPicture'
import { StoryGallery } from './StoryGallery'
import '../../pages/storyPhotos.css'

function PhotoButton({ photo, onOpen }: {
  photo: StoryPhoto
  onOpen: (button: HTMLButtonElement) => void
}) {
  const { lettering, framing, width, height, smallSource } = photo.editorial ?? {}
  const frameStyle = {
    '--story-photo-ratio': framing?.ratio ?? (width && height ? width + ' / ' + height : '3 / 2'),
    '--story-photo-object-position': framing?.position ?? 'center',
    '--story-photo-letter-inset': lettering?.inset ?? '6%',
    '--story-photo-letter-top': lettering?.top ?? '6%',
    '--story-photo-letter-size': lettering?.size ?? '12cqw',
  } as CSSProperties
  const label = photo.caption && photo.caption !== photo.alt ? photo.caption + ' — ' + photo.alt : photo.alt

  return (
    <button type="button" className="story-photo-button" style={frameStyle}
      data-natural-framing={photo.originalFraming && !framing || undefined}
      aria-label={'Enlarge photo: ' + label}
      onClick={(event) => onOpen(event.currentTarget)}>
      <img src={photo.src} alt={photo.alt} width={width} height={height}
        srcSet={smallSource ? smallSource + ' 800w, ' + photo.src + ' ' + width + 'w' : undefined}
        sizes={smallSource ? '(max-width: 800px) 92vw, 68rem' : undefined}
        loading="lazy" decoding="async" />
      {lettering && (
        <>
          <span className="story-photo-lettering" data-anchor={lettering.anchor ?? 'left'}
            data-wrap={lettering.wrap || undefined} aria-hidden="true">
            {lettering.lines.map((line) => <span key={line}>{line}</span>)}
          </span>
          {lettering.foreground && (
            <span className="story-photo-foreground" aria-hidden="true"
              style={{ backgroundImage: 'url("' + lettering.foreground + '")' }} />
          )}
        </>
      )}
    </button>
  )
}

export function StoryMemoryPhotos({ photos }: { photos: readonly StoryPhoto[] }) {
  if (!photos.some((photo) => photo.editorial)) return <StoryGallery photos={photos} />

  return (
    <StoryGallery photos={photos} lightboxClass="story-photo-lightbox" renderPhotos={(openPhoto) => (
      <ul className="story-photo-collection" role="list">
        {photos.map((photo, index) => (
          <li key={photo.src} data-story-reveal data-screenshot={photo.editorial?.screenshot || undefined}>
            <figure>
              {photo.editorial?.screenshot && <figcaption className="story-photo-caption">{photo.caption}</figcaption>}
              <PhotoButton photo={photo} onOpen={(button) => openPhoto(index, button)} />
              {!photo.editorial?.screenshot && photo.caption && (
                <figcaption className={photo.editorial?.lettering ? 'story-photo-sr-only' : 'story-photo-caption'}>
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
    )} />
  )
}

export function StoryFeaturedPhoto({ memory }: { memory: StoryFeaturedMemory }) {
  const [photo, ...additional] = memory.photos
  if (!photo) return null

  return (
    <div className="story-featured-memory">
      <div className="story-photo-heart" aria-hidden="true">♥</div>
      <StoryGallery photos={memory.photos} lightboxClass="story-photo-lightbox" renderPhotos={(openPhoto) => (
        <>
          <figure className="story-featured-figure" data-story-reveal>
            <PhotoButton photo={photo} onOpen={(button) => openPhoto(0, button)} />
            <figcaption className="story-featured-caption">
              {photo.editorial?.lettering
                ? <span className="story-photo-sr-only">{photo.caption ?? memory.title}</span>
                : <span>{photo.caption ?? memory.title}</span>}
              {memory.date && <StoryDate date={memory.date} />}
            </figcaption>
          </figure>
          {!!additional.length && (
            <ul className="story-photo-collection" role="list">
              {additional.map((item, index) => (
                <li key={item.src} data-story-reveal>
                  <figure>
                    <PhotoButton photo={item} onOpen={(button) => openPhoto(index + 1, button)} />
                    {item.caption && <figcaption className="story-photo-caption">{item.caption}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          )}
        </>
      )} />
      {memory.location && <p className="story-location">{memory.location}</p>}
      {memory.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </div>
  )
}
