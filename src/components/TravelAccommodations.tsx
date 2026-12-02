import { recommendedHotels } from '../content/hotels'

export function TravelAccommodations() {
  return (
    <section className="travel" aria-labelledby="travel-heading">
      <h2 id="travel-heading">Travel &amp; Accommodations</h2>
      <p>For our family and friends traveling to celebrate with us.</p>
      {recommendedHotels.length > 0 ? (
        <ul className="hotel-list">
          {recommendedHotels.map(({ name, address, website, distance, photo }) => (
            <li key={website} className="hotel">
              {photo && <img src={photo} alt="" width="88" height="88" loading="lazy" />}
              <div>
                <h3>{name}</h3>
                <p>{address}{distance && ` · ${distance} from the venue`}</p>
                <a href={website} aria-label={`View hotel: ${name}`}>View hotel</a>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hotel-status">Hotel recommendations are coming soon.</p>
      )}
    </section>
  )
}
