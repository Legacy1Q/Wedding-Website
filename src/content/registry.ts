import targetPhoto from '../assets/registry/target-lifestyle.webp'
import amazonPhoto from '../assets/registry/amazon-lifestyle.webp'
import amazon from '../assets/registry/amazon.svg'
import ikea from '../assets/registry/ikea.svg'
import target from '../assets/registry/target.svg'
import walmart from '../assets/registry/walmart.svg'

export type FeaturedGift = {
  id: string
  name: string
  image: string
  imageAlt: string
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

export const retailers: readonly RegistryRetailer[] = [
  { id: 'amazon', name: 'Amazon', logo: amazon, logoAlt: '', description: 'Kitchen and household essentials.', registryUrl: 'https://www.amazon.com/wedding/guest-view/1MNYTJAXW2I6M', featuredItems: [], isActive: true, displayOrder: 1 },
  { id: 'target', name: 'Target', logo: target, logoAlt: '', description: 'Home décor, bedding, and everyday living.', registryUrl: 'https://www.target.com/gift-registry/gift/mike-and-larissa-registry', featuredItems: [], isActive: true, displayOrder: 2 },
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
