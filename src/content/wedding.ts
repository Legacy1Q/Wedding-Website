export const wedding = {
  groom: 'Michael',
  bride: 'Larissa',
  contacts: [
    { role: 'Groom', phone: '571-643-1281', email: 'mdsims@outlook.com' },
    { role: 'Bride', phone: '937-210-1542', email: 'donut15shop@gmail.com' },
  ],
  date: { iso: '2027-03-20', label: 'March 20, 2027' },
  // Midnight at the start of the wedding day in Eastern Daylight Time. 
  countdownTarget: '2027-03-20T00:00:00-04:00',
  venue: 'Mt. Tabor Church of God',
  scripture: {
    verse: 'Delight yourself in the Lord, and he will give you the desires of your heart',
    reference: 'Psalm 37:4',
  },
} as const
