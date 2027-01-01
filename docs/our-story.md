# Editing Our Story

Edit `src/content/ourStory.ts` and run `npm run dev`. Open `/our-story` for the public layout or `/our-story?preview` in Vite development to see draft content.

## Add a year, part, or memory

Add a year with a stable `id`, a display `label`, an `order`, and a `parts` array. Each part has its own stable `id`, `title`, `order`, `status`, and `memories`. Parts can include an `introduction` and an ivory or seafoam `background`. The page derives continuous Roman numerals across years and alternates ordinary cards across the timeline. Gallery, featured, and proposal items span both columns. On mobile the cards follow the same reading order along the left timeline.

Give each memory a unique ID and use an `order` between neighboring items. Dates appear as written and do not control the order.

```ts
{
  id: 'unique-memory-id',
  title: 'Your memory title',
  order: 25,
  status: 'draft',
  type: 'standard',
  date: { label: 'October 2024', iso: '2024-10' },
  paragraphs: ['Your approved text goes here.'],
}
```

Use `date.end: { label, iso }` for a date range. Other fields include `location`, `quotes` with optional speaker or scripture references, and `photos`. Card treatments include `standard`, `prayer`, `photo`, `letter`, `dialogue`, and `editorial-photo`. Use `gallery` for a standalone collection or `featured` for a full-width milestone. Publish the memory when it is ready. Empty collections stay hidden until they have photos.

## Add photographs

Enter web-ready photos in the relevant memory's `photos` array. Import each file from `src/assets` and give it meaningful alt text. For example:

```ts
photos: [{ src: firstVisitPhoto, alt: 'Describe what is in the photo', caption: 'Optional caption', shape: 'landscape' }]
```

Photos support `portrait`, `landscape`, or `square` framing, plus optional `date` and `location` in the gallery. Use `originalFraming: true` to keep the whole image visible. Letter cards use the stationery frame. The approved title overlays, aspect ratios, and foreground cutout live in `src/content/storyPhotoAssets.ts`. An `editorial` photo can specify width, height, crop, caption lines, anchor, font size, and an aligned transparent WebP foreground. Set `screenshot: true` within `editorial` to put the caption above an uncropped image.

Titled uploads in `src/assets/our-story` can use names like `Part III - First Letter -- Our keepsake.jpg`. The part prefix targets the part, the title attaches to an existing memory or gallery, and the optional text after ` -- ` supplies the caption. Legacy `Chapter III` prefixes still work. Unmatched titled uploads appear as a gallery inside the relevant part. Unassigned photos go into **More Memories Together**. Use JPG, PNG, WebP, or AVIF and keep private originals outside `src/assets`. Permanently redact sensitive pixels and strip metadata before adding a screenshot.

For photo-only entries, use `src/assets/story/part-photos`. Name a file `Part VI - ICE 2.jpg` or put `ICE 2.jpg` in a `Part VI` subfolder. That photo appears in the part's standalone gallery with **ICE** over the image. The number remains in the filename for ordering photos, and years such as **2025** stay visible in the title.

Use `src/content/labeledStoryPhotoDetails.ts` to choose a shared caption for files with different names or adjust where a title sits. Set `collectionId` there to place the photo in an existing gallery at its position in the timeline.

## Edit the proposal or closing sections

The proposal is a memory in Part VII. Its first photo appears above the perspective cards. Add approved proposal-day photographs to the `photos` array and keep captions accurate. Edit the story paragraphs independently in `src/content/proposalStory.ts`. The perspective records in `ourStory.ts` support an optional portrait, excerpt, photographs, and signature. Each perspective can be published independently.

The faith and closing sections are in `closingSections`. Use the faith section for approved paragraphs, scripture references, and photos. It also supports a backdrop. Publish these sections when the content is ready.
