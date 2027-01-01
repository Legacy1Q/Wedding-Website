import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import type { StoryPhoto } from '../../content/ourStory'

type OpenPhoto = (index: number, button: HTMLButtonElement) => void

export function StoryGallery({ photos, renderPhotos, className, lightboxClass }: {
  photos: readonly StoryPhoto[]
  renderPhotos?: (openPhoto: OpenPhoto) => ReactNode
  className?: string
  lightboxClass?: string
}) {
  const [active, setActive] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const photo = active === null ? undefined : photos[active]

  useEffect(() => {
    if (photo && !dialog.current?.open) dialog.current?.showModal()
  }, [photo])

  function openPhoto(index: number, button: HTMLButtonElement) {
    trigger.current = button
    setActive(index)
  }

  function move(direction: number) {
    setActive((index) => index === null ? null : (index + direction + photos.length) % photos.length)
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (photos.length < 2) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  if (!photos.length) return <p>More photos are coming soon.</p>

  return (
    <>
      {renderPhotos ? renderPhotos(openPhoto) : <ul className={className ? 'story-gallery ' + className : 'story-gallery'}>
        {photos.map((item, index) => (
          <li key={index} data-story-reveal>
            <figure>
              <button type="button" className="story-gallery-trigger" aria-label={`Enlarge photo: ${item.alt}`}
                data-shape={item.shape ?? (item.originalFraming ? 'square' : 'landscape')}
                onClick={(event) => openPhoto(index, event.currentTarget)}>
                <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
              </button>
              {item.caption && <figcaption>{item.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>}
      <dialog className={lightboxClass ? 'story-lightbox ' + lightboxClass : 'story-lightbox'}
        data-shape={photo?.shape} aria-label="Photo gallery" ref={dialog}
        onKeyDown={onKeyDown}
        onClose={() => { setActive(null); trigger.current?.focus({ preventScroll: true }) }}>
        <button type="button" className="story-lightbox-close" onClick={() => dialog.current?.close()} autoFocus>Close</button>
        {photo && active !== null && (
          <figure>
            <img key={active} src={photo.src} alt={photo.alt} />
            <figcaption aria-live="polite">
              {active + 1} of {photos.length}
              {photo.caption && ` · ${photo.caption}`}
              {photo.date && ` · ${photo.date}`}
              {photo.location && ` · ${photo.location}`}
            </figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <div className="story-lightbox-nav">
            <button type="button" onClick={() => move(-1)}>Previous photo</button>
            <button type="button" onClick={() => move(1)}>Next photo</button>
          </div>
        )}
      </dialog>
    </>
  )
}
