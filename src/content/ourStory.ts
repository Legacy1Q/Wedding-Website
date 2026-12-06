import portrait from '../assets/engagement.jpg'
import waterfront from '../assets/sunrise.jpg'

export type StoryPhoto = {
  src: string
  alt: string
  caption?: string
  date?: string
  location?: string
  shape?: 'portrait' | 'landscape' | 'square'
}

export type StoryMilestone = {
  id: string
  title: string
  description: string
  date?: { label: string; iso?: string }
  location?: string
  photo?: StoryPhoto
}

type StoryChapter = {
  enabled: boolean
  title: string
}

type Perspective = {
  title: string
  paragraphs: readonly string[]
  photo?: StoryPhoto
}

const engagementPhoto = {
  src: portrait,
  alt: 'Michael and Larissa together in their engagement portrait',
  shape: 'portrait',
} satisfies StoryPhoto

const waterfrontPhoto = {
  src: waterfront,
  alt: 'A bridge and waterfront under a warm evening sky',
  shape: 'landscape',
} satisfies StoryPhoto

// Replace these draft passages and stand-in photographs with approved story content.
export const ourStory: {
  hero: { photo: StoryPhoto; subtitle: string }
  meeting: StoryChapter & { photo: StoryPhoto; paragraphs: readonly string[] }
  timeline: StoryChapter & { milestones: readonly StoryMilestone[] }
  faith: StoryChapter & { verse: string; reference: string; paragraphs: readonly string[] }
  proposal: StoryChapter & {
    photo: StoryPhoto
    date?: { label: string; iso?: string }
    location?: string
    perspectives: readonly Perspective[]
  }
  gallery: StoryChapter & { photos: readonly StoryPhoto[] }
  closing: { photo: StoryPhoto; message: string }
} = {
  hero: { photo: engagementPhoto, subtitle: 'Two Hearts. One Journey. With God.' },
  meeting: {
    enabled: true,
    title: 'Where It All Began',
    photo: { ...engagementPhoto, caption: 'Engagement portrait · chapter photo to come' },
    paragraphs: ['We’ll share the story of how we met here.'],
  },
  timeline: {
    enabled: true,
    title: 'Our Relationship Timeline',
    milestones: [
      {
        id: 'story-beginnings-placeholder',
        title: 'The Early Chapters',
        description: 'The dates and memories from the beginning of our story will go here.',
      },
      {
        id: 'story-memories-placeholder',
        title: 'Memories Along the Way',
        description: 'More milestones and photos from our journey together will go here.',
      },
    ],
  },
  faith: {
    enabled: true,
    title: 'With God at the Center',
    verse: 'A threefold cord is not quickly broken.',
    reference: 'Ecclesiastes 4:12 (KJV)',
    paragraphs: ['Our personal testimony will go here.'],
  },
  proposal: {
    enabled: true,
    title: 'The Beginning of Forever',
    photo: { ...engagementPhoto, caption: 'Engagement portrait · proposal photo to come' },
    perspectives: [
      { title: 'His Perspective', paragraphs: ['Michael’s proposal story will go here.'] },
      { title: 'Her Perspective', paragraphs: ['Larissa’s proposal story will go here.'] },
    ],
  },
  gallery: {
    enabled: true,
    title: 'Memories Together',
    photos: [
      { ...engagementPhoto, caption: 'Engagement portrait' },
      { ...waterfrontPhoto, caption: 'Waterfront photograph · gallery stand-in' },
    ],
  },
  closing: {
    photo: waterfrontPhoto,
    message: 'Our story doesn’t end here. It’s only just beginning.',
  },
}
