import firstText from '../assets/story/growing-together/first-phone-call-text.webp'
import firstCall from '../assets/story/growing-together/first-phone-call-redacted.webp'
import fallPicnic from '../assets/story/growing-together/october-2025.webp'
import walmart from '../assets/story/growing-together/november-walmart-2025.webp'
import birthday from '../assets/story/growing-together/larissa-birthday-2025.webp'
import disneyPark from '../assets/story/growing-together/disney-2025-park.webp'
import disneyRide from '../assets/story/growing-together/disney-2025-ride.webp'
import iLoveYou from '../assets/story/growing-together/i-love-you.webp'
import iLoveYouSmall from '../assets/story/growing-together/i-love-you-small.webp'
import iLoveYouForeground from '../assets/story/growing-together/i-love-you-foreground.webp'
import wetlandsOverlook from '../assets/story/proposal/wetlands-overlook.webp'
import theProposal from '../assets/story/proposal/the-proposal.webp'
import theWatch from '../assets/story/proposal/the-watch.webp'
import engagementToast from '../assets/story/proposal/engagement-toast.webp'
import soonToBeTheSims from '../assets/story/proposal/soon-to-be-the-sims.webp'
import moonlitPortrait from '../assets/story/proposal/moonlit-portrait.webp'
import jumpingForJoy from '../assets/story/proposal/jumping-for-joy.webp'
import canoeUnderTheBridge from '../assets/story/proposal/canoe-under-the-bridge.webp'
import familyRemembrance from '../assets/story/proposal/family-remembrance.webp'
import type { StoryPhoto } from './ourStory'

export const storyPhotoAssets = {
  firstText: {
    src: firstText,
    caption: 'FIRST PHONE CALL (TEXT)', shape: 'portrait',
    alt: 'A screenshot of their first text exchange, starting with “Guess who??”',
    editorial: {
      width: 946, height: 2048,
      screenshot: true,
    },
  },
  firstCall: {
    src: firstCall,
    caption: 'FIRST PHONE CALL', shape: 'portrait',
    alt: 'The first phone call screen with the call duration visible and the phone number covered',
    editorial: {
      width: 921, height: 2048,
      screenshot: true,
    },
  },
  fallPicnic: {
    src: fallPicnic,
    caption: 'Fall Picnic', shape: 'landscape',
    alt: 'Mi-key and Larissa making wide-eyed faces together in a field',
    editorial: {
      width: 960, height: 720,
      lettering: { lines: ['FALL', 'PICNIC'], size: '16cqw' },
    },
  },
  walmart: {
    src: walmart,
    caption: 'NOVEMBER WALMART 2025', shape: 'portrait',
    alt: 'Mi-key and Larissa smiling together in a Walmart aisle',
    editorial: {
      width: 960, height: 1280,
      framing: { ratio: '1 / 1', position: 'center 52%' },
      lettering: { lines: ['NOVEMBER', 'WALMART', '2025'], anchor: 'right', inset: '5%', size: '12.5cqw' },
    },
  },
  birthday: {
    src: birthday,
    caption: "LARISSA'S B-DAY 2025", shape: 'landscape',
    alt: 'Mi-key and Larissa standing in winter coats outside on Larissa’s birthday',
    editorial: {
      width: 960, height: 720,
      lettering: { lines: ["LARISSA'S", 'B-DAY', '2025'], size: '12cqw', top: '5%' },
    },
  },
  disneyPark: {
    src: disneyPark,
    caption: 'DISNEY 2025', shape: 'portrait',
    alt: 'Mi-key and Larissa in matching Disney shirts in front of a blue-roofed pavilion',
    editorial: {
      width: 960, height: 1280,
      framing: { ratio: '4 / 3', position: 'center 48%' },
      lettering: { lines: ['DISNEY', '2025'], size: '15cqw' },
    },
  },
  disneyRide: {
    src: disneyRide,
    caption: 'DISNEY 2025', shape: 'portrait',
    alt: 'Mi-key and Larissa wearing matching yellow glasses on a Disney ride',
    editorial: {
      width: 720, height: 1280,
      framing: { ratio: '4 / 3', position: 'center 43%' },
      lettering: { lines: ['DISNEY', '2025'], size: '14.5cqw' },
    },
  },
  iLoveYou: {
    src: iLoveYou,
    caption: 'I LOVE YOU', shape: 'landscape',
    alt: 'Mi-key and Larissa smiling across a restaurant table',
    date: 'May 22, 2026',
    editorial: {
      width: 1600, height: 720, smallSource: iLoveYouSmall,
      lettering: { lines: ['I LOVE YOU'], anchor: 'center', top: '4%', size: '12.5cqw', foreground: iLoveYouForeground },
    },
  },
} satisfies Record<string, StoryPhoto>

export const proposalLeadPhoto = {
  src: theProposal, caption: 'The proposal', shape: 'portrait',
  alt: 'Mi-key kneeling and holding out an open box to Larissa on the wetlands dock',
} satisfies StoryPhoto

export const proposalPhotos = [
  {
    src: wetlandsOverlook, caption: 'At the wetlands overlook', shape: 'landscape',
    alt: 'Mi-key and Larissa smiling on the wooden overlook beside the wetland and fall trees',
  },
  {
    src: theWatch, caption: 'The watch', shape: 'portrait',
    alt: 'A close-up of the gold watch on Larissa’s wrist',
  },
  {
    src: engagementToast, caption: 'Bride and groom to be', shape: 'portrait',
    alt: 'Two coffee cups held together, labeled “Bride to be” and “Groom to be”',
  },
  {
    src: soonToBeTheSims, caption: 'Soon to be Mr. and Mrs. Sims', shape: 'portrait',
    alt: 'A heart-shaped sign held by the couple with their wedding date, March 20, 2027',
  },
  {
    src: moonlitPortrait, caption: 'By the water at night', shape: 'landscape',
    alt: 'Larissa and Mi-key smiling at each other as light reflects off the water behind them',
  },
  {
    src: jumpingForJoy, caption: 'Jumping for joy', shape: 'portrait',
    alt: 'Larissa holding the heart-shaped sign as Mi-key jumps in the air beside her',
  },
  {
    src: canoeUnderTheBridge, caption: 'Under the bridge lights', shape: 'landscape',
    alt: 'A black-and-white photo of the couple in a canoe beneath a lit bridge',
  },
] satisfies readonly StoryPhoto[]

export const proposalMemorialPhoto = {
  src: familyRemembrance, caption: 'In Remembrance of Mama Kit Seeley', shape: 'portrait',
  alt: 'Mi-key and Larissa standing beside flowers and a framed portrait at a memorial service',
} satisfies StoryPhoto
