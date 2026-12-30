import type { StoryPhoto, StorySection } from './ourStory'

type NumberedSection = StorySection & { number: string }

function titleKey(value: string) {
  return value.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ')
    .trim().replace(/^(?:the|our|his|her) /, '')
}

export function attachStoryPhotos(sections: readonly NumberedSection[], files: Record<string, string>): NumberedSection[] {
  const bySection = new Map<string, StoryPhoto[]>()
  const byMemory = new Map<string, StoryPhoto[]>()
  const chapters = sections.filter(({ number }) => number)
  const visibleChapters = chapters.filter(({ status }) => status === 'published')

  for (const [path, src] of Object.entries(files).sort(([left], [right]) => left.localeCompare(right))) {
    const filename = path.slice(path.lastIndexOf('/') + 1).replace(/\.[^.]+$/, '')
    const chapterPrefix = /^Chapter\s+(\d+|[IVXLCDM]+)\s*[-–—]\s*/i.exec(filename)
    const chapterNumber = chapterPrefix?.[1].toUpperCase()
    const name = filename.slice(chapterPrefix?.[0].length ?? 0)
    const [title, customCaption] = name.split(' -- ', 2)
    const caption = customCaption?.trim() || title.trim()
    if (!caption) continue

    const numberedChapter = /^\d+$/.test(chapterNumber ?? '')
      ? chapters[Number(chapterNumber) - 1]
      : chapters.find(({ number }) => number === chapterNumber)
    const chapter = numberedChapter?.status === 'published' && numberedChapter.type !== 'closing' && numberedChapter.type !== 'photo-timeline' ? numberedChapter : undefined
    const candidates = chapterPrefix ? (chapter ? [chapter] : []) : visibleChapters
    const matches = candidates.flatMap((section) => section.type === 'timeline'
      ? section.memories
        .filter((memory) => memory.status === 'published' && titleKey(memory.title) === titleKey(title))
        .map((memory) => section.id + '/' + memory.id)
      : [])
    const photo = { src, caption, alt: caption, originalFraming: true }
    const bucket = matches.length === 1 ? byMemory : bySection
    const placement = matches.length === 1 ? matches[0] : chapter?.id ?? 'more-memories'
    const photos = bucket.get(placement) ?? []
    photos.push(photo)
    bucket.set(placement, photos)
  }

  return sections.map((section) => {
    const photos = bySection.get(section.id)
    switch (section.type) {
      case 'timeline':
        return {
          ...section,
          chapterPhotos: [...(section.chapterPhotos ?? []), ...(photos ?? [])],
          memories: section.memories.map((memory) => {
            const uploads = byMemory.get(section.id + '/' + memory.id)
            return uploads ? { ...memory, photos: [...(memory.photos ?? []), ...uploads] } : memory
          }),
        }
      case 'gallery':
        return photos ? { ...section, status: 'published', photos: [...section.photos, ...photos] } : section
      case 'proposal':
      case 'faith':
        return photos ? { ...section, photos: [...(section.photos ?? []), ...photos] } : section
      default:
        return section
    }
  })
}
