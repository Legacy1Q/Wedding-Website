import amazonQuilt from '../assets/registry/gift 1.jpg'
import amazonCookware from '../assets/registry/amazon-cuisinart-77-13.webp'
import amazonClothesline from '../assets/registry/amazon-retractable-clothesline.webp'
import amazonWallDecal from '../assets/registry/amazon-best-things-wall-decal.webp'
import targetGiftCard from '../assets/registry/target-wedding-gift-card.webp'
import targetDoormat from '../assets/registry/target-oh-hello-doormat.webp'
import targetBathTowel from '../assets/registry/target-total-fresh-bath-towel.webp'
import targetPillow from '../assets/registry/target-standard-queen-pillow.webp'
import targetPhoto from '../assets/registry/target-lifestyle.webp'
import amazonPhoto from '../assets/registry/amazon-lifestyle.webp'
import amazon from '../assets/registry/amazon.svg'
import ikea from '../assets/registry/ikea.svg'
import target from '../assets/registry/target.svg'
import walmart from '../assets/registry/walmart.svg'

export type FeaturedGift = {
  id: string
  name: string
  image?: string
  imageAlt?: string
  description?: string
  category?: string
  price?: string
  personalNote?: string
  isMostWanted: boolean
  purchaseStatus?: 'purchased'
  registryItemUrl?: string
  productUrl?: string
  displayOrder: number
  isActive: boolean
}

export type RegistryRetailer = {
  id: string
  name: string
  logo: string
  logoAlt: string
  description?: string
  registryUrl?: string
  featuredItems: readonly FeaturedGift[]
  isActive: boolean
  displayOrder: number
}

const amazonFeaturedItems: readonly FeaturedGift[] = [
  {
    id: 'amazon-b0h9k7lhn3',
    name: 'Retractable Double Clothesline',
    image: amazonClothesline,
    imageAlt: 'Gray retractable clothesline with two cords and wall mounting hardware',
    description: 'Gray wall-mounted stainless steel clothesline, 16.7 ft.',
    registryItemUrl: 'https://www.amazon.com/dp/B0H9K7LHN3?colid=1MNYTJAXW2I6M&coliid=I3359W7G7WLPV9&ref_=wr_ov_pt',
    isMostWanted: true,
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'amazon-b09317nmdf',
    name: '“The Best Things in Life” Vinyl Wall Decal',
    image: amazonWallDecal,
    imageAlt: 'Wall decal reading “The best things in life are the people we love… The places we’ve been & the memories we’ve made along the way.”',
    description: 'The people we love, the places we’ve been, and the memories.',
    registryItemUrl: 'https://www.amazon.com/dp/B09317NMDF?colid=1MNYTJAXW2I6M&coliid=I1TIXN1KWESPLF&ref_=wr_ov_pt',
    isMostWanted: true,
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'amazon-b0drwcnr4h',
    name: 'Cuisinart Chef’s Classic 13-Piece Stainless Steel Cookware Set',
    image: amazonCookware,
    imageAlt: 'Stainless steel pots and pans, glass lids, and a steamer insert',
    description: 'Model 77-13. Induction compatible and oven safe.',
    registryItemUrl: 'https://www.amazon.com/dp/B0DRWCNR4H?colid=1MNYTJAXW2I6M&coliid=I2KM7VN9319KNN&ref_=wr_ov_pt',
    isMostWanted: true,
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'amazon-b0b6gzgj2j',
    name: 'Exclusivo Mezcla 3-Piece Queen Quilt Set, White',
    image: amazonQuilt,
    imageAlt: 'White quilt and matching pillow shams on a bed',
    description: 'Lightweight striped microfiber, 90 × 96 in.',
    registryItemUrl: 'https://www.amazon.com/dp/B0B6GZGJ2J?colid=1MNYTJAXW2I6M&coliid=I2MBJDSXAZEBHZ&ref_=wr_ov_pt',
    isMostWanted: true,
    displayOrder: 4,
    isActive: true,
  },
]

const targetFeaturedItems: readonly FeaturedGift[] = [
  {
    id: 'target-91616500',
    name: 'Wedding Ampersand Target GiftCard',
    image: targetGiftCard,
    imageAlt: 'Green gift card with flowers and the words “forever & always”',
    productUrl: 'https://www.target.com/p/wedding-ampersand-target-giftcard-10/-/A-91616500?preselect=91616500',
    isMostWanted: true,
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'target-82253410',
    name: 'Threshold “Oh Hello” Doormat, Black',
    image: targetDoormat,
    imageAlt: 'Black rectangular doormat with “Oh, hello.” written in white script',
    description: '18 × 30 in.',
    registryItemUrl: 'https://www.target.com/p/1-39-6-34-x2-39-6-34-oh-hello-doormat-black-threshold-8482/-/A-82253410?regMode=REGST&registryId=98f53fa0-f116-11f1-a328-41e5a8cf2f4b&lnk=reg_items_view&pageFrom=myitems&backLinkUrl=%2Fgift-registry%2Fmy-registry%3FregistryType%3DWEDDING%26type%3DWEDDING%26registryId%3D98f53fa0-f116-11f1-a328-41e5a8cf2f4b%26lnk%3Dreg_mode_plp&backLinkName=my+registry&registryTitle=Mike+%26+Larissa%27s+Wedding+Registry&reg_type=wedding&registryType=wedding&itemLineNum=bfc8fc00-0153-11f2-8d70-cf51f58dd069',
    isMostWanted: true,
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'target-81781595',
    name: 'Threshold Total Fresh Antimicrobial Bath Towel, Dark Gray',
    image: targetBathTowel,
    imageAlt: 'Folded dark gray bath towel with a ribbed border',
    registryItemUrl: 'https://www.target.com/p/total-fresh-antimicrobial-bath-towel-dark-gray-threshold-8482/-/A-81781595?regMode=REGST&registryId=98f53fa0-f116-11f1-a328-41e5a8cf2f4b&lnk=reg_items_view&pageFrom=myitems&backLinkUrl=%2Fgift-registry%2Fmy-registry%3FregistryType%3DWEDDING%26type%3DWEDDING%26registryId%3D98f53fa0-f116-11f1-a328-41e5a8cf2f4b%26lnk%3Dreg_mode_plp&backLinkName=my+registry&registryTitle=Mike+%26+Larissa%27s+Wedding+Registry&reg_type=wedding&registryType=wedding&itemLineNum=08047590-0153-11f2-8d70-cf51f58dd069',
    isMostWanted: true,
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'target-13970482',
    name: 'Room Essentials Standard/Queen Plush Pillow, White',
    image: targetPillow,
    imageAlt: 'White rectangular pillow with a subtle dotted pattern',
    description: 'Soft and machine washable.',
    registryItemUrl: 'https://www.target.com/p/standard-queen-soft-machine-washable-plush-pillow-white-room-essentials-8482/-/A-13970482?regMode=REGST&registryId=98f53fa0-f116-11f1-a328-41e5a8cf2f4b&lnk=reg_items_view&pageFrom=myitems&backLinkUrl=%2Fgift-registry%2Fmy-registry%3FregistryType%3DWEDDING%26type%3DWEDDING%26registryId%3D98f53fa0-f116-11f1-a328-41e5a8cf2f4b%26lnk%3Dreg_mode_plp&backLinkName=my+registry&registryTitle=Mike+%26+Larissa%27s+Wedding+Registry&reg_type=wedding&registryType=wedding&itemLineNum=8510ad50-0154-11f2-a726-8f85d83ee8ad',
    isMostWanted: true,
    displayOrder: 4,
    isActive: true,
  },
]

export const retailers: readonly RegistryRetailer[] = [
  { id: 'amazon', name: 'Amazon', logo: amazon, logoAlt: '', description: 'Kitchen and household essentials.', registryUrl: 'https://www.amazon.com/wedding/guest-view/1MNYTJAXW2I6M', featuredItems: amazonFeaturedItems, isActive: true, displayOrder: 1 },
  { id: 'target', name: 'Target', logo: target, logoAlt: '', description: 'Home décor, bedding, and everyday living.', registryUrl: 'https://www.target.com/gift-registry/gift/mike-and-larissa-registry', featuredItems: targetFeaturedItems, isActive: true, displayOrder: 2 },
  { id: 'walmart', name: 'Walmart', logo: walmart, logoAlt: '', description: 'Practical essentials for the home.', featuredItems: [], isActive: false, displayOrder: 3 },
  { id: 'ikea', name: 'IKEA', logo: ikea, logoAlt: '', description: 'Furniture and home furnishings.', featuredItems: [], isActive: false, displayOrder: 4 },
]

// Draft copy and scripture until the couple provides final wording.
export const registryCopy = {
  subtitle: 'As We Begin Our Life Together',
  thanksHeading: 'With Grateful Hearts',
  thanks: 'Your presence, prayers, and love as we begin our marriage are gifts in themselves. For those who wish to bless us as we begin this new chapter together, we’ll share our wedding registries here.',
  closingHeading: 'Thank You for Your Love & Support',
  verse: 'I thank my God upon every remembrance of you.',
  reference: 'Philippians 1:3 (KJV)',
  closing: 'We are truly grateful for your kindness, generosity, and prayers as we begin our marriage together.',
} as const

export function registryLink(url?: string) {
  if (!url) return undefined
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href
  } catch {
    return undefined
  }
}

export function giftLink(gift: FeaturedGift, fullRegistry: string) {
  return registryLink(gift.registryItemUrl) ?? registryLink(gift.productUrl) ?? fullRegistry
}

export function featuredGifts(retailer: RegistryRetailer) {
  const items = retailer.featuredItems
    .filter(({ isActive }) => isActive)
    .sort((left, right) => left.displayOrder - right.displayOrder)
    .slice(0, 4)

  const sampleImage = retailer.id === 'amazon' ? amazonPhoto
    : retailer.id === 'target' ? targetPhoto : undefined
  if (!import.meta.env.DEV || items.length || !sampleImage) return { items, isPreview: false }

  return {
    isPreview: true,
    items: Array.from({ length: 4 }, (_, index): FeaturedGift => ({
      id: `sample-${index + 1}`,
      name: `Sample gift ${index + 1}`,
      image: sampleImage,
      imageAlt: '',
      isMostWanted: index === 0,
      isActive: true,
      displayOrder: index,
    })),
  }
}
