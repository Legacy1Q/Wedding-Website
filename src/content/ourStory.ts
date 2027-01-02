import portrait from '../assets/engagement.jpg'
import firstVisitPhoto from '../assets/story/first-visit-and-letter/Chapter III - 1st picture (First Visit).jpg'
import firstLetterPhoto from '../assets/story/first-visit-and-letter/Chapter III - First Letter.jpg'
import firstWalkPhoto from '../assets/story/first-visit-and-letter/Chapter III - First walk.jpg'
import flowersPhoto from '../assets/story/waiting-stage/Chapter II - Valentines flowers .jpg'
import engagementToast from '../assets/story/proposal/engagement-toast.webp'
import { labeledStoryPhotoDetails } from './labeledStoryPhotoDetails'
import { herProposalParagraphs, hisProposalParagraphs } from './proposalStory'
import { attachLabeledPartPhotos, attachStoryPhotos } from './storyPhotoUploads'
import { proposalLeadPhoto, proposalMemorialPhoto, proposalPhotos, storyPhotoAssets } from './storyPhotoAssets'

export type EditorialPhoto = {
  width?: number
  height?: number
  screenshot?: boolean
  smallSource?: string
  framing?: { ratio: string; position: string }
  lettering?: {
    lines: readonly string[]
    anchor?: 'left' | 'center' | 'right'
    inset?: string
    top?: string
    size: string
    wrap?: boolean
    foreground?: string
  }
}

export type StoryPhoto = {
  src: string
  alt: string
  caption?: string
  date?: string
  location?: string
  shape?: 'portrait' | 'landscape' | 'square'
  originalFraming?: boolean
  editorial?: EditorialPhoto
}

type StoryDatePoint = { label: string; iso?: string }
export type StoryDateValue = StoryDatePoint & { end?: StoryDatePoint }

type Publication = 'draft' | 'published'

export type StoryQuote = {
  text: string
  speaker?: string
  reference?: string
}

type StoryEntry = {
  id: string
  title: string
  order: number
  status: Publication
}

type MemoryDetails = StoryEntry & {
  date?: StoryDateValue
  paragraphs?: readonly string[]
  quotes?: readonly StoryQuote[]
  location?: string
}

export type StoryMemory = MemoryDetails & {
  type: 'standard' | 'prayer' | 'photo' | 'letter' | 'dialogue'
  photos?: readonly StoryPhoto[]
}

export type StoryGalleryMemory = MemoryDetails & { type: 'gallery'; photos: readonly StoryPhoto[] }
export type StoryFeaturedMemory = MemoryDetails & { type: 'featured'; photos: readonly StoryPhoto[] }
export type StoryPhotoMemory = MemoryDetails & { type: 'editorial-photo'; photos: readonly StoryPhoto[] }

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

export type StoryProposalMemory = MemoryDetails & {
  type: 'proposal'
  photos?: readonly StoryPhoto[]
  closingPhoto?: StoryPhoto
  perspectives: Readonly<Partial<Record<'his' | 'her', ProposalPerspective>>>
}

export type StoryItem = StoryMemory | StoryGalleryMemory | StoryFeaturedMemory | StoryPhotoMemory | StoryProposalMemory

export type StoryPart = StoryEntry & {
  legacyNumber?: string
  introduction?: readonly string[]
  background?: 'ivory' | 'seafoam'
  memories: readonly StoryItem[]
  photos?: readonly StoryPhoto[]
}

export type NumberedStoryPart = StoryPart & { number: string }

export type StoryYear = {
  id: string
  label: string
  order: number
  parts: readonly StoryPart[]
}

export type StoryClosingSection = StoryEntry & {
  introduction?: readonly string[]
} & (
  | { type: 'faith'; paragraphs?: readonly string[]; scriptures?: readonly StoryQuote[]; photos?: readonly StoryPhoto[]; backdrop?: StoryPhoto }
  | { type: 'closing'; photo: StoryPhoto; message: string }
)

function memory(details: Omit<StoryMemory, 'status' | 'type'> & { type?: StoryMemory['type'] }): StoryMemory {
  return { status: 'published', type: 'standard', ...details }
}

function gallery(id: string, title: string, order: number, photos: readonly StoryPhoto[] = []): StoryGalleryMemory {
  return { id, title, order, status: 'published', type: 'gallery', photos }
}

const engagementPhoto = {
  src: portrait,
  alt: 'Mi-key and Larissa together in their engagement portrait',
  shape: 'portrait',
} satisfies StoryPhoto

export const ourStory: {
  hero: { photo: StoryPhoto; names: string; subtitle: string }
  years: readonly StoryYear[]
  closingSections: readonly StoryClosingSection[]
} = {
  hero: {
    photo: { src: engagementToast, alt: 'Two coffee cups labeled “Bride to be” and “Groom to be”' },
    names: 'Mi-key & Larissa', subtitle: 'Two Hearts. One Journey. With God.',
  },
  years: [
    {
      id: 'story-2024', label: '2024', order: 2024,
      parts: [
        {
          id: 'the-prayer', title: 'The Prayer', order: 10, legacyNumber: 'I', status: 'published',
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
          id: 'the-waiting-stage', title: 'Coming Together', order: 20, legacyNumber: 'II', status: 'published',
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
          ],
        },
      ],
    },
    {
      id: 'story-2025', label: '2025', order: 2025,
      parts: [
        {
          id: 'first-visit-and-letter', title: 'The First Visit', order: 10, legacyNumber: 'III', status: 'published',
          memories: [
            memory({
              id: 'the-flowers', title: 'The Flowers', order: 10, type: 'photo',
              date: { label: 'February 14, 2025', iso: '2025-02-14' },
              paragraphs: ['Mi-key sent Larissa flowers.'],
              photos: [{ src: flowersPhoto, caption: 'Valentines flowers', alt: 'A bouquet of red, pink, and white flowers', originalFraming: true }],
            }),
            memory({
              id: 'the-next-step', title: 'The Next Step', order: 20,
              paragraphs: ["Larissa went and talked to Bro. & Sis. Price about the flowers and said she'd be delighted to get to know him better."],
            }),
            memory({
              id: 'the-first-visit', title: 'The First Visit', order: 30, type: 'photo',
              date: { label: 'March 21, 2025', iso: '2025-03-21' },
              paragraphs: ['Mi-key came up to visit Larissa for their first visit.'],
              photos: [{ src: firstVisitPhoto, caption: '1st picture (First Visit)', alt: 'A photo of Mi-key and Larissa together during their first visit', originalFraming: true }],
            }),
            gallery('first-walk', 'First Walk', 40, [
              { src: firstWalkPhoto, caption: 'First walk', alt: 'Mi-key and Larissa together outdoors on a walk', shape: 'landscape', originalFraming: true },
            ]),
            memory({
              id: 'her-first-letter', title: 'Her First Letter', order: 50, type: 'letter',
              date: { label: 'April 5, 2025', iso: '2025-04-05' },
              paragraphs: ['Larissa came down to Virginia for their second visit and received her first letter from Mi-key.'],
              photos: [{ src: firstLetterPhoto, caption: 'First Letter', alt: 'An envelope with a gift bag and soft toy', originalFraming: true }],
            }),
          ],
        },
        {
          id: 'the-first-phone-call', title: 'Getting to Know Each Other', order: 20, legacyNumber: 'IV', status: 'published',
          memories: [
            gallery('james-and-lauren-wedding', 'James and Lauren Wedding', 10),
            gallery('manassas-campmeeting', 'Manassas Campmeeting', 20),
            gallery('jordan-and-lydia-wedding', 'Jordan and Lydia Wedding', 30),
            gallery('first-phone-call-and-text', 'First Phone Call & Text', 40,
              [storyPhotoAssets.firstText, storyPhotoAssets.firstCall]),
            memory({
              id: 'his-excitement', title: 'His Excitement', order: 50, type: 'dialogue',
              date: { label: 'July 28, 2025', iso: '2025-07-28' },
              paragraphs: ['Mi-key and Larissa called for the first time of their relationship. He was excited and elated, so much so that Mi-key screamed within the first few seconds of the call.'],
              quotes: [{ speaker: 'Mi-key', text: 'RISSSSSSSSSSSSSSSSS!!!' }],
            }),
            memory({
              id: 'her-surprise', title: 'Her Surprise', order: 60,
              paragraphs: ["She was hesitant because she didn't like talking on the phone. Yet, she wanted to move on to the next step, and after the phone call, she was pleasantly surprised and enjoyed every minute of the call."],
            }),
          ],
        },
        {
          id: 'the-first-date', title: 'Dating', order: 30, legacyNumber: 'V', status: 'published',
          memories: [
            memory({
              id: 'our-first-official-date', title: 'Our First Official Date', order: 10, type: 'photo',
              date: { label: 'October 11, 2025', iso: '2025-10-11' },
              location: 'Firebirds, Tysons Corner, Virginia.',
              paragraphs: ['The two went on their first official date at Firebirds in Tysons Corner, Virginia.'],
            }),
            {
              id: 'october-2025', title: 'Fall Picnic', order: 20, type: 'editorial-photo', status: 'published',
              photos: [storyPhotoAssets.fallPicnic],
            },
            gallery('fall-picnic', 'Fall Picnic', 25),
            {
              id: 'november-walmart', title: 'November Walmart 2025', order: 30, type: 'editorial-photo', status: 'published',
              photos: [storyPhotoAssets.walmart],
            },
            gallery('national-battlefield', 'National Battlefield', 40),
            gallery('sunday-school-picnic', 'Sunday School Picnic', 50),
            gallery('larissa-birthday', "Larissa's Birthday", 60, [storyPhotoAssets.birthday]),
            gallery('disney-2025', 'Disney 2025', 70, [storyPhotoAssets.disneyPark, storyPhotoAssets.disneyRide]),
          ],
        },
      ],
    },
    {
      id: 'story-2026', label: '2026', order: 2026,
      parts: [
        {
          id: 'growing-together', title: 'Growing Together', order: 10, legacyNumber: 'VI', status: 'published',
          memories: [
            gallery('new-years', "New Year's", 10),
            memory({
              id: 'first-valentines-together', title: "Our First Valentine's Day Together", order: 20,
              date: { label: 'February 14, 2026', iso: '2026-02-14' },
              paragraphs: ["Mi-key and Larissa enjoyed their first Valentine's Day together at White Castle."],
            }),
            gallery('valentines-day', "Valentine's Day", 30),
            gallery('march', 'March', 40),
            gallery('easter-weekend', 'Easter Weekend', 50),
            {
              id: 'three-special-words', title: 'Three Special Words', order: 60, type: 'featured', status: 'published',
              date: { label: 'May 22, 2026', iso: '2026-05-22' },
              paragraphs: ['Mi-key and Larissa said "I Love You" together.'],
              photos: [storyPhotoAssets.iLoveYou],
            },
            gallery('memorial-day', 'Memorial Weekend', 70),
            gallery('summer', 'Summer', 80),
            gallery('more-memories', 'More Memories Together', 90),
          ],
        },
        {
          id: 'the-beginning-of-forever', title: 'The Proposal', order: 20, legacyNumber: 'VII', status: 'published',
          memories: [
            {
              id: 'proposal-perspectives', title: 'Proposal Perspectives', order: 10, status: 'published', type: 'proposal',
              date: { label: 'October 24, 2026', iso: '2026-10-24' },
              location: 'Highbanks Metro Park, at the wetlands dock',
              photos: [proposalLeadPhoto, { ...engagementPhoto, caption: 'Engagement portrait' }, ...proposalPhotos],
              closingPhoto: proposalMemorialPhoto,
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
          ],
        },
      ],
    },
  ],
  closingSections: [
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

function hasContent(memory: StoryItem, preview: boolean) {
  if (memory.photos?.length) return true
  if (memory.type === 'gallery' || memory.type === 'editorial-photo' || memory.type === 'featured') return false
  if (memory.type === 'proposal') {
    return !!memory.closingPhoto || Object.values(memory.perspectives).some((perspective) => showPerspective(perspective, preview))
  }
  return hasStoryText(memory.paragraphs) || !!memory.quotes?.some(({ text }) => text.trim())
}

const uploadedPhotos = import.meta.glob<string>('../assets/our-story/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', {
  eager: true,
  import: 'default',
  query: '?url',
})

const labeledPartPhotos = import.meta.glob<string>('../assets/story/part-photos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', {
  eager: true,
  import: 'default',
  query: '?url',
})

export function storyYears(years: readonly StoryYear[], preview = false) {
  let partNumber = 0
  const numbered = [...years].sort((left, right) => left.order - right.order).map((year) => ({
    ...year,
    parts: [...year.parts].sort((left, right) => left.order - right.order).map((part) => ({
      ...part, number: romanNumeral(++partNumber),
    })),
  }))
  const parts = attachLabeledPartPhotos(
    attachStoryPhotos(numbered.flatMap((year) => year.parts), uploadedPhotos), labeledPartPhotos, labeledStoryPhotoDetails,
  )
  const partsById = new Map(parts.map((part) => [part.id, part]))

  return numbered.map((year) => ({
    ...year,
    parts: year.parts.map((part) => {
      const withPhotos = partsById.get(part.id) ?? part
      return {
        ...withPhotos,
        memories: withPhotos.memories
          .filter((memory) => (preview || memory.status === 'published') && hasContent(memory, preview))
          .sort((left, right) => left.order - right.order),
      }
    }).filter((part) => (preview || part.status === 'published') && (part.memories.length > 0 || !!part.photos?.length)),
  })).filter((year) => year.parts.length > 0)
}

export function storyClosingSections(sections: readonly StoryClosingSection[], preview: boolean) {
  return [...sections].sort((left, right) => left.order - right.order).filter((section) => preview
    || (section.status === 'published' && (section.type === 'closing' ? !!section.message.trim()
      : hasStoryText(section.paragraphs) || hasStoryText(section.introduction)
        || !!section.scriptures?.some(({ text }) => text.trim()) || !!section.photos?.length)))
}
