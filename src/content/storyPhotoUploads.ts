import type { NumberedStoryPart, StoryPhoto } from './ourStory'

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
    const filename = path.slice(path.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '')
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
