import comfortInnPhoto from '../assets/hotels/comfort-inn.webp'
import cobblestonePhoto from '../assets/hotels/cobblestone-indian-lake.webp'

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
    website: 'https://be.synxis.com/?adult=1&arrive=2027-03-19&chain=7721&child=0&currency=USD&depart=2027-03-21&group=SIMSWED&hotel=46080&level=hotel&locale=en-US&productcurrency=USD&rooms=1',
  },
  {
    name: 'Cobblestone Hotel & Suites - Russells Point at Indian Lake',
    address: '211 Lincoln Blvd, Russells Point, OH 43348',
    photo: cobblestonePhoto,
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=211+Lincoln+Blvd%2C+Russells+Point%2C+OH+43348',
    website: 'https://staycobblestone.com/oh/indian-lake/',
  },
]
