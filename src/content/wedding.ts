type WeddingTime = { iso: string; label: string }

type WeddingEvent = {
  title: 'Ceremony' | 'Reception'
  venue: string
  address?: string
  time?: WeddingTime
  musicStarts?: WeddingTime
}

const ceremony = {
  title: 'Ceremony',
  venue: 'Mt. Tabor Church of God',
  address: '8113 Co Rd 13, De Graff, OH 43318',
  time: { iso: '2027-03-20T16:00:00-04:00', label: '4:00 p.m. ET' },
  musicStarts: { iso: '2027-03-20T15:30:00-04:00', label: '3:30 p.m. ET' },
} satisfies WeddingEvent

export const weddingEvents: readonly WeddingEvent[] = [ceremony]

export const wedding = {
  groom: 'Michael',
  bride: 'Larissa',
  contacts: [
    { role: 'Groom', phone: '571-643-1281', email: 'mdsims@outlook.com' },
    { role: 'Bride', phone: '937-210-1542', email: 'donut15shop@gmail.com' },
  ],
  date: { iso: '2027-03-20', label: 'March 20, 2027' },
  countdownTarget: ceremony.time.iso,
  scripture: {
    verse: 'Delight yourself in the Lord, and he will give you the desires of your heart',
    reference: 'Psalm 37:4',
  },
} as const
