type Hotel = {
  name: string
  address: string
  website: string
  distance?: string
  photo?: string
}

export const recommendedHotels: readonly Hotel[] = [
  {
    name: 'Comfort Inn Bellefontaine',
    address: '260 Northview, Bellefontaine, OH 43311',
    website: 'https://www.choicehotels.com/ohio/bellefontaine/comfort-inn-hotels/oh087',
  },
  {
    name: 'Super 8 by Wyndham Bellefontaine',
    address: '1117 North Main Street, Bellefontaine, OH 43311',
    website: 'https://www.wyndhamhotels.com/super-8/bellefontaine-ohio/super-8-bellefontaine',
  },
]
