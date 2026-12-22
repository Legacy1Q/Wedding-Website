import comfortInnPhoto from '../assets/hotels/comfort-inn.webp'
import super8Photo from '../assets/hotels/super-8.webp'

type Hotel = {
  name: string
  address: string
  website: string
  distance?: string
  photo?: string
  directionsUrl?: string
  roomBlock?: string
}

export const recommendedHotels: readonly Hotel[] = [
  {
    name: 'Comfort Inn Bellefontaine',
    address: '260 Northview, Bellefontaine, OH 43311',
    photo: comfortInnPhoto,
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=260+Northview%2C+Bellefontaine%2C+OH+43311',
    website: 'https://www.choicehotels.com/ohio/bellefontaine/comfort-inn-hotels/oh087',
  },
  {
    name: 'Super 8 by Wyndham Bellefontaine',
    address: '1117 North Main Street, Bellefontaine, OH 43311',
    photo: super8Photo,
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=1117+North+Main+Street%2C+Bellefontaine%2C+OH+43311',
    website: 'https://www.wyndhamhotels.com/super-8/bellefontaine-ohio/super-8-bellefontaine',
  },
]
