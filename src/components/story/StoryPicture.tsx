import type { StoryPhoto } from '../../content/ourStory'

export function StoryDate({ date }: { date: { label: string; iso?: string } }) {
  return date.iso ? <time dateTime={date.iso}>{date.label}</time> : <>{date.label}</>
}

export function StoryPicture({ photo }: { photo: StoryPhoto }) {
  return (
    <figure className="story-picture" data-shape={photo.shape}>
      <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  )
}
