import portrait from '../assets/engagement.jpg'
import { herProposalParagraphs, hisProposalParagraphs } from './proposalStory'
import { attachStoryPhotos } from './storyPhotoUploads'

export type StoryPhoto = {
  src: string
  alt: string
  caption?: string
  date?: string
  location?: string
  shape?: 'portrait' | 'landscape' | 'square'
  originalFraming?: boolean
}

type StoryDatePoint = { label: string; iso?: string }
export type StoryDateValue = StoryDatePoint & { end?: StoryDatePoint }

type Publication = 'draft' | 'published'

export type StoryQuote = {
  text: string
  speaker?: string
  reference?: string
}

export type StoryMemory = {
  id: string
  title: string
  order: number
  status: Publication
  type: 'standard' | 'prayer' | 'photo' | 'letter' | 'dialogue'
  date?: StoryDateValue
  paragraphs?: readonly string[]
  quotes?: readonly StoryQuote[]
  photos?: readonly StoryPhoto[]
  location?: string
}

type ChapterDetails = {
  id: string
  title: string
  order: number
  status: Publication
  introduction?: readonly string[]
  background?: 'ivory' | 'seafoam'
}

export type TimelineChapter = ChapterDetails & {
  type: 'timeline'
  chapterPhotos?: readonly StoryPhoto[]
  memories: readonly StoryMemory[]
}

export type ProposalPerspective = {
  title: string
  name: string
  portrait?: StoryPhoto
  excerpt?: string
  status: Publication
  paragraphs?: readonly string[]
  photos?: readonly StoryPhoto[]
  signature?: string
}

export type StoryChapter = TimelineChapter | (ChapterDetails & (
  | { type: 'faith'; paragraphs?: readonly string[]; scriptures?: readonly StoryQuote[]; photos?: readonly StoryPhoto[]; backdrop?: StoryPhoto }
  | { type: 'proposal'; date?: StoryDateValue; location?: string; photos?: readonly StoryPhoto[];
      perspectives: Readonly<Partial<Record<'his' | 'her', ProposalPerspective>>> }
  | { type: 'closing'; photo: StoryPhoto; message: string }
))

export type StoryGallerySection = ChapterDetails & { type: 'gallery'; photos: readonly StoryPhoto[] }
export type StorySection = StoryChapter | StoryGallerySection

function memory(details: Omit<StoryMemory, 'status' | 'type'> & { type?: StoryMemory['type'] }): StoryMemory {
  return { status: 'published', type: 'standard', ...details }
}

const engagementPhoto = {
  src: portrait,
  alt: 'Mi-key and Larissa together in their engagement portrait',
  shape: 'portrait',
} satisfies StoryPhoto

export const ourStory: {
  hero: { photo: StoryPhoto; names: string; subtitle: string }
  sections: readonly StorySection[]
} = {
  hero: { photo: engagementPhoto, names: 'Mi-key & Larissa', subtitle: 'Two Hearts. One Journey. With God.' },
  sections: [
    {
      id: 'the-prayer', title: 'The Prayer', order: 10, status: 'published', type: 'timeline',
      memories: [
        memory({
          id: 'it-all-began', title: 'It All Began with Prayer', order: 10,
          paragraphs: ['A lot of time was spent in prayer. One looking to find the one God would send him, the other waiting for the one God would send her.'],
        }),
        memory({
          id: 'his-prayer', title: 'His Prayer', order: 20, type: 'prayer',
          date: { label: 'October 2024', iso: '2024-10' },
          quotes: [{ text: 'God give me someone who loves You more than me but who will love me for who i am.' }],
        }),
        memory({
          id: 'her-prayer', title: 'Her Prayer', order: 30, type: 'prayer',
          date: { label: 'October 12, 2024', iso: '2024-10-12' },
          quotes: [{ text: 'God i know my mom is dying, can she at least meet my man before she dies.' }],
        }),
      ],
    },
    {
      id: 'the-waiting-stage', title: 'The Waiting Stage', order: 20, status: 'published', type: 'timeline',
      memories: [
        memory({
          id: 'inquiring-about-her', title: 'Inquiring About Her', order: 10,
          date: { label: 'November 2024', iso: '2024-11' },
          paragraphs: ['After his prayer, he inquired about her in November of 2024.'],
        }),
        memory({
          id: 'a-familiar-name', title: 'A Familiar Name', order: 20,
          date: { label: 'October 13, 2024', iso: '2024-10-13' },
          paragraphs: ['The day after her prayer, the name and face Mi-key Sims began to appear in her prayers for God to be the director of her steps.'],
        }),
        memory({
          id: 'patience-and-trust', title: 'Patience and Trust', order: 30,
          paragraphs: ['The two exercised patience and trust through unexpected events, unaware of what was happening in the background.'],
        }),
        memory({
          id: 'the-flowers', title: 'The Flowers', order: 40, type: 'photo',
          date: { label: 'February 14, 2025', iso: '2025-02-14' },
          paragraphs: ['Mi-key sent Larissa flowers.'],
        }),
        memory({
          id: 'the-next-step', title: 'The Next Step', order: 50,
          paragraphs: ["Larissa went and talked to Bro. & Sis. Price about the flowers and said she'd be delighted to get to know him better."],
        }),
      ],
    },
    {
      id: 'first-visit-and-letter', title: 'The First Visit & Letter', order: 30, status: 'published', type: 'timeline',
      memories: [
        memory({
          id: 'the-first-visit', title: 'The First Visit', order: 10, type: 'photo',
          date: { label: 'March 21, 2025', iso: '2025-03-21' },
          paragraphs: ['Mi-key came up to visit Larissa for their first visit.'],
        }),
        memory({
          id: 'her-first-letter', title: 'Her First Letter', order: 20, type: 'letter',
          date: { label: 'April 5, 2025', iso: '2025-04-05' },
          paragraphs: ['Larissa came down to Virginia for their second visit and received her first letter from Mi-key.'],
        }),
      ],
    },
    {
      id: 'the-first-phone-call', title: 'The First Phone Call', order: 40, status: 'published', type: 'timeline',
      memories: [
        memory({
          id: 'his-excitement', title: 'His Excitement', order: 10, type: 'dialogue',
          date: { label: 'July 28, 2025', iso: '2025-07-28' },
          paragraphs: ['Mi-key and Larissa called for the first time of their relationship. He was excited and elated, so much so that Mi-key screamed within the first few seconds of the call.'],
          quotes: [{ speaker: 'Mi-key', text: 'RISSSSSSSSSSSSSSSSS!!!' }],
        }),
        memory({
          id: 'her-surprise', title: 'Her Surprise', order: 20,
          paragraphs: ["She was hesitant because she didn't like talking on the phone. Yet, she wanted to move on to the next step, and after the phone call, she was pleasantly surprised and enjoyed every minute of the call."],
        }),
      ],
    },
    {
      id: 'the-first-date', title: 'The First Date', order: 50, status: 'published', type: 'timeline',
      memories: [
        memory({
          id: 'our-first-official-date', title: 'Our First Official Date', order: 10, type: 'photo',
          date: { label: 'October 11, 2025', iso: '2025-10-11' },
          location: 'Firebirds, Tysons Corner, Virginia.',
          paragraphs: ['The two went on their first official date at Firebirds in Tysons Corner, Virginia.'],
        }),
      ],
    },
    {
      id: 'memories-together', title: 'Memories Together', order: 55, status: 'published', type: 'gallery', background: 'seafoam',
      photos: [{ ...engagementPhoto, caption: 'Engagement portrait' }],
    },
    {
      id: 'growing-together', title: 'Growing Together', order: 60, status: 'published', type: 'timeline',
      memories: [
        memory({
          id: 'first-valentines-together', title: "Our First Valentine's Day Together", order: 10,
          date: { label: 'February 14, 2026', iso: '2026-02-14' },
          paragraphs: ["Mi-key and Larissa enjoyed their first Valentine's Day together at White Castle."],
        }),
        memory({
          id: 'three-special-words', title: 'Three Special Words', order: 20, type: 'dialogue',
          date: { label: 'May 22, 2026', iso: '2026-05-22' },
          paragraphs: ['Mi-key and Larissa said "I Love You" together.'],
          quotes: [{ text: 'I Love You' }],
        }),
      ],
    },
    {
      id: 'more-memories', title: 'More Memories Together', order: 65, status: 'draft', type: 'gallery', background: 'seafoam',
      photos: [],
    },
    {
      id: 'the-beginning-of-forever', title: 'Proposal', order: 70, status: 'published', type: 'proposal',
      date: { label: 'October 24, 2026', iso: '2026-10-24' },
      location: 'Wetland Spur Trail, Highbanks Metro Park',
      photos: [],
      perspectives: {
        his: {
          title: 'His Perspective',
          name: 'Mi-key',
          status: 'published',
          excerpt: 'I knew I wanted to marry Riss sometime around March or April, and by the end of August, I had made up my mind that the next time I went up to see her, I was going to propose.',
          paragraphs: hisProposalParagraphs,
        },
        her: {
          title: 'Her Perspective',
          name: 'Larissa',
          status: 'published',
          excerpt: 'Late Saturday Morning, I met Mi-key in Marysville, and together we went to Columbus to explore and see a couple of waterfalls.',
          paragraphs: herProposalParagraphs,
        },
      },
    },
    {
      id: 'with-god-at-the-center', title: 'With God at the Center', order: 80, status: 'draft', type: 'faith',
    },
    {
      id: 'our-next-chapter', title: 'Our Next Chapter', order: 90, status: 'draft', type: 'closing',
      photo: engagementPhoto,
      message: 'Our story doesn’t end here. It’s only just beginning.',
    },
  ],
}

export function hasStoryText(paragraphs?: readonly string[]) {
  return paragraphs?.some((paragraph) => paragraph.trim()) ?? false
}

export function showPerspective(perspective: ProposalPerspective, preview: boolean) {
  return preview || (perspective.status === 'published'
    && (hasStoryText(perspective.paragraphs) || !!perspective.photos?.length))
}

function romanNumeral(value: number) {
  let result = ''
  const symbols = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ] as const
  for (const [amount, symbol] of symbols) {
    result += symbol.repeat(Math.floor(value / amount))
    value %= amount
  }
  return result
}

function hasContent(section: StorySection, preview: boolean) {
  switch (section.type) {
    case 'timeline': return section.memories.length > 0 || !!section.chapterPhotos?.length
    case 'gallery': return section.photos.length > 0
    case 'closing': return !!section.message.trim()
    case 'faith': return hasStoryText(section.paragraphs) || hasStoryText(section.introduction)
      || !!section.scriptures?.some(({ text }) => text.trim()) || !!section.photos?.length
    case 'proposal': return !!(section.date || section.location || section.photos?.length)
      || hasStoryText(section.introduction)
      || Object.values(section.perspectives).some((perspective) => showPerspective(perspective, preview))
  }
}

const uploadedPhotos = import.meta.glob<string>('../assets/our-story/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', {
  eager: true,
  import: 'default',
  query: '?url',
})

export function storySections(sections: readonly StorySection[], preview = false) {
  let chapter = 0
  const numbered = [...sections].sort((left, right) => left.order - right.order).map((section) => {
    // Draft chapters retain their place in the story's numbering.
    const number = section.type === 'gallery' ? '' : romanNumeral(++chapter)
    if (section.type !== 'timeline') return { ...section, number }
    const memories = section.memories
      .filter((memory) => (preview || memory.status === 'published') && (
        preview || !!(memory.date || memory.location?.trim() || memory.photos?.length)
        || hasStoryText(memory.paragraphs) || memory.quotes?.some(({ text }) => text.trim())
      ))
      .sort((left, right) => left.order - right.order)
    return { ...section, number, memories }
  })
  return attachStoryPhotos(numbered, uploadedPhotos)
    .filter((section) => preview || (section.status === 'published' && hasContent(section, preview)))
}
