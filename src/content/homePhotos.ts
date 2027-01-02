import storyPhoto from '../assets/story/first-visit-and-letter/Chapter III - First walk.jpg'
import rsvpPhoto from '../assets/rsvp-stationery.webp'
import registryPhoto from '../assets/registry/gift-table.webp'
import churchPhoto from '../assets/countdown-church.webp'

const photos = import.meta.glob<string>(
  '../assets/{countdown-photo,journey-story,journey-rsvp,journey-registry}.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)

function photoFor(name: string, fallback: string) {
  return Object.entries(photos).find(([path]) => path.startsWith(`../assets/${name}.`))?.[1] ?? fallback
}

export const homePhotos = {
  countdown: photoFor('countdown-photo', churchPhoto),
  '/our-story': photoFor('journey-story', storyPhoto),
  '/rsvp': photoFor('journey-rsvp', rsvpPhoto),
  '/registry': photoFor('journey-registry', registryPhoto),
}
