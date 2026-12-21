# Featured wedding gifts

Edit `src/content/registry.ts` to manage the Registry page. Run `npm run dev` and open `/registry` to see the layout. Amazon and Target show labeled fictional samples in Vite development when their featured lists are empty. Production builds show only configured gifts.

## Add or reorder featured gifts

Place your product photos in `src/assets/registry` and import each image at the top of `src/content/registry.ts`. Add an entry to the retailer's `featuredItems` array:

```ts
{
  id: 'unique-gift-id',
  name: 'Name shown to guests',
  image: giftPhoto,
  imageAlt: 'A short description of the product photo',
  isMostWanted: true,
  displayOrder: 1,
  isActive: true,
}
```

Use a unique ID within each retailer and lower numbers for earlier positions. The page shows up to four active gifts per retailer. Remove an entry or set `isActive: false` to hide it. Optional fields include `description`, `category`, `price` (a formatted reference amount, such as `'$50'`), `personalNote`, and `purchaseStatus: 'purchased'`. Purchase status is maintained manually. Guests should confirm current details on the retailer's site.

## Set link destinations

Set `registryItemUrl` to a verified HTTPS guest link for this item within your wedding registry. Verify it in a signed-out browser and confirm it leads to the item in the registry. Leave it blank when no verified link is available. The default gift destination is the full wedding registry. Add `productUrl` only when you explicitly approve a regular product page as an alternative. A configured registry item link takes precedence over a product link.

## Enable a retailer

Set `isActive: true` and add the store's full HTTPS wedding registry URL as `registryUrl`. The section and its quick-navigation link appear together, in `displayOrder`. A retailer can appear before its featured gifts are ready.

## Add the four Amazon photos

Save the four photos in `src/assets/registry` as `amazon-gift-1.jpg` through `amazon-gift-4.jpg`, in the same order as the Amazon gifts. The Registry page loads each photo above its View Gift button. Use JPEG files with those names.
