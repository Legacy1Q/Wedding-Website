import firstText from '../assets/story/growing-together/first-phone-call-text.webp'
import firstCall from '../assets/story/growing-together/first-phone-call-redacted.webp'
import october from '../assets/story/growing-together/october-2025.webp'
import walmart from '../assets/story/growing-together/november-walmart-2025.webp'
import birthday from '../assets/story/growing-together/larissa-birthday-2025.webp'
import disneyPark from '../assets/story/growing-together/disney-2025-park.webp'
import disneyRide from '../assets/story/growing-together/disney-2025-ride.webp'
import finale from '../assets/story/growing-together/i-love-you.webp'
import finaleSmall from '../assets/story/growing-together/i-love-you-small.webp'
import finaleForeground from '../assets/story/growing-together/i-love-you-foreground.webp'
import type { StoryDateValue, StoryPhoto } from './ourStory'

export type StoryPhotoMilestone = StoryPhoto & {
  id: string
  order: number
  caption: string
  width: number
  height: number
  screenshot?: boolean
  featured?: boolean
  displayDate?: StoryDateValue
  smallSource?: string
  framing?: { ratio: string; position: string }
  lettering?: {
    lines: readonly string[]
    anchor?: 'left' | 'center' | 'right'
    inset?: string
    top?: string
    size: string
    foreground?: string
  }
}

export const growingTogetherPhotos: readonly StoryPhotoMilestone[] = [
  {
    id: 'first-call-text', order: 10, src: firstText, width: 946, height: 2048,
    caption: 'FIRST PHONE CALL (TEXT)', shape: 'portrait', screenshot: true,
    alt: 'A screenshot of their first text exchange, starting with “Guess who??”',
  },
  {
    id: 'first-call', order: 20, src: firstCall, width: 921, height: 2048,
    caption: 'FIRST PHONE CALL', shape: 'portrait', screenshot: true,
    alt: 'The first phone call screen with the call duration visible and the phone number covered',
  },
  {
    id: 'october-2025', order: 30, src: october, width: 960, height: 720,
    caption: 'OCTOBER 2025', shape: 'landscape',
    alt: 'Mi-key and Larissa making wide-eyed faces together in a field',
    lettering: { lines: ['OCTOBER', '2025'], size: '16cqw' },
  },
  {
    id: 'november-walmart', order: 40, src: walmart, width: 960, height: 1280,
    caption: 'NOVEMBER WALMART 2025', shape: 'portrait',
    alt: 'Mi-key and Larissa smiling together in a Walmart aisle',
    framing: { ratio: '1 / 1', position: 'center 52%' },
    lettering: { lines: ['NOVEMBER', 'WALMART', '2025'], anchor: 'right', inset: '5%', size: '12.5cqw' },
  },
  {
    id: 'larissa-birthday', order: 50, src: birthday, width: 960, height: 720,
    caption: "LARISSA'S B-DAY 2025", shape: 'landscape',
    alt: 'Mi-key and Larissa standing in winter coats outside on Larissa’s birthday',
    lettering: { lines: ["LARISSA'S", 'B-DAY', '2025'], size: '12cqw', top: '5%' },
  },
  {
    id: 'disney-park', order: 60, src: disneyPark, width: 960, height: 1280,
    caption: 'DISNEY 2025', shape: 'portrait',
    alt: 'Mi-key and Larissa in matching Disney shirts in front of a blue-roofed pavilion',
    framing: { ratio: '4 / 3', position: 'center 48%' },
    lettering: { lines: ['DISNEY', '2025'], size: '15cqw' },
  },
  {
    id: 'disney-ride', order: 70, src: disneyRide, width: 720, height: 1280,
    caption: 'DISNEY 2025', shape: 'portrait',
    alt: 'Mi-key and Larissa wearing matching yellow glasses on a Disney ride',
    framing: { ratio: '4 / 3', position: 'center 43%' },
    lettering: { lines: ['DISNEY', '2025'], size: '14.5cqw' },
  },
  {
    id: 'i-love-you', order: 80, src: finale, width: 1600, height: 720, smallSource: finaleSmall,
    caption: 'I LOVE YOU', shape: 'landscape', featured: true,
    alt: 'Mi-key and Larissa smiling across a restaurant table',
    date: 'May 22, 2026',
    displayDate: { label: 'May 22, 2026', iso: '2026-05-22' },
    lettering: { lines: ['I LOVE YOU'], anchor: 'center', top: '4%', size: '12.5cqw', foreground: finaleForeground },
  },
]
