import type { EditorialPhoto, NumberedStoryPart, StoryPhoto } from './ourStory'

export type LabeledPartPhotoDetails = {
  alt: string
  width: number
  height: number
  caption?: string
  collectionId?: string
  order?: number
  lettering?: Partial<NonNullable<EditorialPhoto['lettering']>>
}

function withoutExtension(path: string) {
  return path.replace(/\.[^/.]+$/, '')
}

export function attachLabeledPartPhotos(
  parts: readonly NumberedStoryPart[], files: Record<string, string>,
  details: Readonly<Record<string, LabeledPartPhotoDetails>> = {},
): NumberedStoryPart[] {
  const byPart = new Map<string, StoryPhoto[]>()
  const byCollection = new Map<string, StoryPhoto[]>()
  const filenames = new Intl.Collator('en', { numeric: true })
  const labeled = Object.entries(files).map(([filename, src]) => {
    const path = withoutExtension(filename)
    const detailsForPhoto = details[path.slice(path.lastIndexOf('/') + 1)]
    return { path, src, detailsForPhoto }
  }).sort((left, right) => (left.detailsForPhoto?.order ?? 0) - (right.detailsForPhoto?.order ?? 0)
    || filenames.compare(left.path, right.path))

  for (const { path, src, detailsForPhoto } of labeled) {
    const segments = path.split('/')
    const stem = segments.pop() ?? ''
    const label = /^Part\s+(\d+|[IVXLCDM]+)\s*[-–—_]\s*/i.exec(stem)
    const folder = segments.reverse().map((segment) => /^Part\s+(\d+|[IVXLCDM]+)(?:$|\s*[-–—_])/i.exec(segment)).find(Boolean)
    const partNumber = (label?.[1] ?? folder?.[1])?.toUpperCase()
    if (!partNumber) continue

    const part = /^\d+$/.test(partNumber) ? parts[Number(partNumber) - 1]
      : parts.find(({ number }) => number === partNumber)
    if (!part) continue

    const { alt, width, height, lettering, caption: approvedCaption, collectionId } = detailsForPhoto ?? {}
    // Keep four-digit years in labels such as October 2025.
    const caption = approvedCaption ?? stem.slice(label?.[0].length ?? 0).trim()
      .replace(/(?:\s*\(\d{1,3}\)|[\s–—_-]+\d{1,3})$/, '').trim()
    if (!caption) continue

    const fontSize = Math.min(15, 60 / Math.sqrt(caption.length))
    const collection = part.memories.find((memory) => memory.type === 'gallery' && memory.id === collectionId)
    const groups = collection ? byCollection : byPart
    const key = collection ? part.id + '/' + collection.id : part.id
    const photos = groups.get(key) ?? []
    photos.push({
      src, caption, alt: alt ?? caption, originalFraming: true,
      editorial: { width, height, lettering: { lines: [caption.toUpperCase()], size: fontSize + 'cqw', wrap: true, ...lettering } },
    })
    groups.set(key, photos)
  }

  return parts.map((part) => {
    const photos = byPart.get(part.id)
    const memories = part.memories.map((memory) => {
      if (memory.type !== 'gallery') return memory
      const uploads = byCollection.get(part.id + '/' + memory.id)
      return uploads ? { ...memory, photos: [...memory.photos, ...uploads] } : memory
    })
    return { ...part, memories, photos: photos ? [...(part.photos ?? []), ...photos] : part.photos }
  })
}

function titleKey(value: string) {
  return value.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ')
    .trim().replace(/^(?:the|our|his|her) /, '')
}

export function attachStoryPhotos(parts: readonly NumberedStoryPart[], files: Record<string, string>): NumberedStoryPart[] {
  const byPart = new Map<string, StoryPhoto[]>()
  const byMemory = new Map<string, StoryPhoto[]>()
  const legacyParts = parts.filter(({ legacyNumber }) => legacyNumber)
  const published = parts.filter(({ status }) => status === 'published')
  const moreMemories = published.flatMap(({ id, memories }) =>
    memories.filter((memory) => memory.id === 'more-memories').map((memory) => id + '/' + memory.id))[0]

  for (const [path, src] of Object.entries(files).sort(([left], [right]) => left.localeCompare(right))) {
    const filename = withoutExtension(path.slice(path.lastIndexOf('/') + 1))
    const prefix = /^(Part|Chapter)\s+(\d+|[IVXLCDM]+)\s*[-–—]\s*/i.exec(filename)
    const legacy = prefix?.[1].toLowerCase() === 'chapter'
    const prefixNumber = prefix?.[2].toUpperCase() ?? ''
    const availableParts = legacy ? legacyParts : parts
    const numbered = /^\d+$/.test(prefixNumber)
      ? availableParts[Number(prefixNumber) - 1]
      : availableParts.find((part) => (legacy ? part.legacyNumber : part.number) === prefixNumber)
    const target = numbered?.status === 'published' ? numbered : undefined
    const name = filename.slice(prefix?.[0].length ?? 0)
    const [title, customCaption] = name.split(' -- ', 2)
    const caption = customCaption?.trim() || title.trim()
    if (!caption) continue

    const matchesIn = (candidates: readonly NumberedStoryPart[]) => candidates.flatMap(({ id, memories }) =>
      memories.filter((memory) => memory.status === 'published' && titleKey(memory.title) === titleKey(title))
        .map((memory) => id + '/' + memory.id))
    let matches = matchesIn(target ? [target] : prefix ? [] : published)
    if (!matches.length && legacy) matches = matchesIn(published) // A memory can move to a different year.
    const proposal = target?.memories.find((memory) => memory.type === 'proposal' && memory.status === 'published')
    const memoryKey = matches.length === 1 ? matches[0]
      : proposal && target ? target.id + '/' + proposal.id
        : target ? undefined : moreMemories
    const bucket = memoryKey ? byMemory : byPart
    const key = memoryKey ?? target?.id
    if (!key) continue

    const photos = bucket.get(key) ?? []
    photos.push({ src, caption, alt: caption, originalFraming: true })
    bucket.set(key, photos)
  }

  return parts.map((part) => {
    const photos = byPart.get(part.id)
    const memories = part.memories.map((memory) => {
      const uploads = byMemory.get(part.id + '/' + memory.id)
      return uploads ? { ...memory, photos: [...(memory.photos ?? []), ...uploads] } : memory
    })
    if (photos) {
      memories.push({
        id: part.id + '-photos', title: 'More Memories Together', type: 'gallery', status: 'published', photos,
        order: Math.max(0, ...memories.map(({ order }) => order)) + 1,
      })
    }
    return { ...part, memories }
  })
}
