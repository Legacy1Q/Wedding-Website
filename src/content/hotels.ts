import comfortInnPhoto from '../assets/hotels/comfort-inn.webp'
import cobblestonePhoto from '../assets/hotels/cobblestone-indian-lake.webp'

type Hotel = {
  name: string
  address: string
  website: string
  distance?: string
  photo?: string
  directionsUrl?: string
  roomBlock?: {
    rooms: number
    stayDates: string
    deadline: { iso: string; label: string }
    groupCode: string
    reservationUrl: string
  }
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
    name: 'Cobblestone Hotel & Suites - Russells Point at Indian Lake',
    address: '211 Lincoln Blvd, Russells Point, OH 43348',
    photo: cobblestonePhoto,
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=211+Lincoln+Blvd%2C+Russells+Point%2C+OH+43348',
    website: 'https://staycobblestone.com/oh/indian-lake/',
    roomBlock: {
      rooms: 20,
      stayDates: 'March 19–21, 2027',
      deadline: { iso: '2027-02-19', label: 'February 19, 2027' },
      groupCode: 'SIMSWED',
      reservationUrl: 'https://be.synxis.com/?adult=1&arrive=2027-03-19&chain=7721&child=0&currency=USD&depart=2027-03-21&group=SIMSWED&hotel=46080&level=hotel&locale=en-US&productcurrency=USD&rooms=1',
    },
  },
]
