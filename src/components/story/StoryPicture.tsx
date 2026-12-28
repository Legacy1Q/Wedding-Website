import type { StoryDateValue, StoryPhoto } from '../../content/ourStory'

function DatePoint({ label, iso }: { label: string; iso?: string }) {
  return iso ? <time dateTime={iso}>{label}</time> : <>{label}</>
}

export function StoryDate({ date }: { date: StoryDateValue }) {
  return (
    <>
      <DatePoint {...date} />
      {date.end && <> – <DatePoint {...date.end} /></>}
    </>
  )
}

export function StoryPicture({ photo }: { photo: StoryPhoto }) {
  return (
    <figure className="story-picture" data-shape={photo.shape} data-original-framing={photo.originalFraming ? true : undefined}>
      <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  )
}
