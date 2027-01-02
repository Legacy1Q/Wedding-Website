# Homepage photographs

Add one JPG, JPEG, PNG, or WebP file per name in `src/assets`. The homepage discovers the file at build time.

| File name without extension | Placement | Current fallback |
| --- | --- | --- |
| `countdown-photo` | Full-width countdown background | Church placeholder (2000 × 900) |
| `journey-story` | Our Story card | Chapter III first walk photo |
| `journey-rsvp` | RSVP card | RSVP stationery photograph |
| `journey-registry` | Registry card | Gift-table photograph |

Use a landscape image around 1600 pixels wide for the countdown and around 800–960 pixels wide for the cards. A compressed WebP is a good default. Keep important details near the center because the frames crop differently across screen sizes. The photo positioning rules are in `src/pages/home.css`.

## Travel cards

The hotel configuration is in `src/content/hotels.ts`. Replace the images by updating the imports there. The current optimized exterior photographs come from the hotels’ official booking pages. The optional `distance`, `directionsUrl`, and `roomBlock` fields appear when present. The cards currently include directions to each hotel’s listed address.

## Favicon and sharing image

Replace `public/wedding-monogram.svg` to change the favicon. The header initials come from the couple’s names in `src/content/wedding.ts`. Once you have a published site and a sharing photo, place an optimized landscape image in `public` and add an `og:image` meta tag to `index.html` with the image’s absolute public HTTPS URL. A 1200 × 630 image works well for link previews.
