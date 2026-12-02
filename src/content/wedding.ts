export const wedding = {
  groom: 'Michael',
  bride: 'Larissa',
  date: { iso: '2027-03-20', label: 'March 20, 2027' },
  // Midnight at the start of the wedding day in Eastern Daylight Time.
  countdownTarget: '2027-03-20T00:00:00-04:00',
  venue: 'Mt. Tabor Church of God',
  scripture: {
    verse: 'Delight yourself in the Lord, and he will give you the desires of your heart',
    reference: 'Psalm 37:4',
  },
} as const
