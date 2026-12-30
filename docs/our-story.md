# Editing Our Story

Edit `src/content/ourStory.ts` and run `npm run dev`. Open `/our-story` to see the public layout, or `/our-story?preview` in Vite development to view draft chapters and memories.

## Add a memory

Find the timeline chapter's `memories` array and add one entry. Use a new stable ID and assign an `order` between the surrounding entries. Ordering follows the numbers, and dates are displayed as written.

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

Use an ISO date such as `2025-03-21` for an exact date. The `label` can stand on its own for a partial date or phrase. For a date range, add `end: { label, iso }` to the date object. Optional fields include `location`, `quotes` and `photos`. A quote has `text` and can include `speaker` and `reference`. Choose `standard`, `prayer`, `photo`, `letter`, or `dialogue` for the card's treatment. Change `status` to `published` once it is ready. The timeline extends, places the milestone, and alternates the card automatically.

## Add a photograph

For titled uploads, add a JPG, PNG, WebP, or AVIF to `src/assets/our-story`. For example, `Chapter III - First Letter.jpg` goes on the existing Her First Letter card and shows “First Letter” below the photo. An optional ` -- ` separates the card title from a different caption, as in `Chapter III - First Letter -- Our keepsake.jpg`. Files with a chapter number and no matching card appear as captioned photos after the existing memories in that chapter. A uniquely matching title can omit the chapter prefix. Other photos without a chapter go into More Memories Together. Save HEIF images as JPG or WebP before uploading them to this folder.

Place a JPG or WebP in `src/assets` and import it at the top of `src/content/ourStory.ts`. Add it to a `photos` array on a memory, the gallery, the faith section, the proposal, or an individual proposal perspective:

```ts
photos: [{ src: firstVisitPhoto, alt: 'Describe what is in the photo', caption: 'Optional caption', shape: 'landscape' }]
```

Choose `portrait`, `landscape`, or `square`. Gallery photos also support optional `date` and `location`. Set a photo as the faith chapter's `backdrop` when you want it behind the testimony. A letter photo is fitted inside its frame to keep the whole page visible.

## Add a Chapter VI photo

Put a web-ready image in `src/assets/story/growing-together` and import it in `src/content/growingTogether.ts`. Add an entry in `growingTogetherPhotos` with a unique `id`, numeric `order`, `src`, `caption`, `alt`, and the image's `width` and `height`. The desktop layout alternates sides by order and keeps the `featured` I LOVE YOU photo last. For a caption inside the image, use `lettering` to set the line breaks, anchor, and size. An optional `framing` sets the crop and `lettering.foreground` accepts a transparent WebP aligned to the source photo. Use `screenshot: true` for a full-height screenshot with its caption above. Strip metadata and permanently cover any private information in the image pixels before adding a screenshot to the site. Chapter VI filenames in the general upload folder appear in More Memories Together.

## Add or publish a chapter

Add a section with its own `id`, `title`, `order`, `status`, and `type`. Use `type: 'timeline'` with a `memories` array to extend the neighboring timeline. An optional `introduction` holds paragraphs, and `background` can set ivory or seafoam. The page generates Roman numerals by sorted order, skips the gallery, and reserves chapter numbers for drafts. The first gallery follows Chapter V. The second gallery slot follows Chapter VI and is a draft until more photos are available.

For the faith chapter, add approved `paragraphs`, `scriptures` (quotes with references), and any photos. The proposal chapter supports its own `date`, `location` and `photos`. The first proposal photo leads the section above both perspectives. Edit Michael’s and Larissa’s paragraphs separately in `src/content/proposalStory.ts`. Edit each preview’s `name`, `excerpt`, and optional `portrait` in `perspectives.his` or `perspectives.her`. Its `photos` and optional `signature` appear in the shared reader when that story is open. The first story paragraph is the default excerpt when `excerpt` is omitted. Each perspective has its own publication status. Publish the proposal chapter when it is ready. The production page hides drafts and empty entries. Content in this file is repository content, so keep private working drafts in a separate private document.
