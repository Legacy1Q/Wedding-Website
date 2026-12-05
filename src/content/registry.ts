import amazon from '../assets/registry/amazon.svg'
import ikea from '../assets/registry/ikea.svg'
import target from '../assets/registry/target.svg'
import walmart from '../assets/registry/walmart.svg'

export type RegistryRetailer = {
  id: string
  name: string
  logo: string
  logoAlt: string
  description?: string
  registryUrl?: string
  isActive: boolean
  displayOrder: number
}

export const retailers: readonly RegistryRetailer[] = [
  { id: 'amazon', name: 'Amazon', logo: amazon, logoAlt: '', isActive: true, displayOrder: 1 },
  { id: 'target', name: 'Target', logo: target, logoAlt: '', isActive: true, displayOrder: 2 },
  { id: 'walmart', name: 'Walmart', logo: walmart, logoAlt: '', isActive: true, displayOrder: 3 },
  { id: 'ikea', name: 'IKEA', logo: ikea, logoAlt: '', isActive: true, displayOrder: 4 },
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
