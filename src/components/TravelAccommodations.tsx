import { recommendedHotels } from '../content/hotels'

export function TravelAccommodations() {
  return (
    <section className="travel" aria-labelledby="travel-heading">
      <h2 id="travel-heading">Travel &amp; Accommodations</h2>
      <span className="home-divider" aria-hidden="true">◇</span>
      <p>For our family and friends traveling to celebrate with us.</p>
      {recommendedHotels.length > 0 ? (
        <ul className="hotel-list" role="list">
          {recommendedHotels.map(({ name, address, website, distance, photo, directionsUrl, roomBlock }) => (
            <li key={website} className="hotel" data-home-reveal>
              {photo && (
                <div className="home-card-photo">
                  <img src={photo} alt={`Exterior of ${name}`} loading="lazy" decoding="async" />
                </div>
              )}
              <div className="hotel-copy">
                <h3>{name}</h3>
                <p>{address}</p>
                {distance && <p>{distance} from the venue</p>}
                {roomBlock && (
                  <>
                    <p>A wedding block of {roomBlock.rooms} rooms is available for {roomBlock.stayDates}.</p>
                    <p>Book by <strong><time dateTime={roomBlock.deadline.iso}>{roomBlock.deadline.label}</time></strong> with group code <strong>{roomBlock.groupCode}</strong>.</p>
                  </>
                )}
                <div className="hotel-actions">
                  {roomBlock && (
                    <a className="hotel-booking home-card-action" href={roomBlock.reservationUrl}
                      aria-label={`Book the wedding room block at ${name}`}>
                      Book the wedding room block <span className="home-arrow" aria-hidden="true">↗</span>
                    </a>
                  )}
                  <a className={roomBlock ? undefined : 'hotel-booking home-card-action'} href={website} aria-label={`View hotel: ${name}`}>
                    View hotel {!roomBlock && <span className="home-arrow" aria-hidden="true">↗</span>}
                  </a>
                  {directionsUrl && <a href={directionsUrl} aria-label={`Directions to ${name}`}>Directions</a>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>Hotel recommendations are coming soon.</p>
      )}
    </section>
  )
}
