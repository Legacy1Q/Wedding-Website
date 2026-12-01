export const wedding = {
  groom: 'Michael',
  bride: 'Larissa',
  date: { iso: '2027-03-20', label: 'March 20, 2027' },
  // Midnight at the start of the wedding day in Eastern Daylight Time.
  countdownTarget: '2027-03-20T00:00:00-04:00',
  venue: 'Mt. Tabor Church of God',
  scripture: {
    verse: 'He hath made everything beautiful in his time',
    reference: 'Ecclesiastes 3:11',
  },
} as const
