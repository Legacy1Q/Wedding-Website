import { wedding, weddingEvents } from '../content/wedding'

export function WeddingDayDetails() {
  const { date } = wedding

  return (
    <section className="wedding-day" aria-labelledby="wedding-day-heading">
      <h2 id="wedding-day-heading">Wedding Day</h2>
      <p><time dateTime={date.iso}>{date.label}</time></p>
      <div className="wedding-events">
        {weddingEvents.map(({ title, venue, address, time, musicStarts }) => (
          <div className="wedding-event" key={title}>
            <h3>{title}</h3>
            {time && <p><strong><time dateTime={time.iso}>{time.label}</time></strong></p>}
            {musicStarts && <p>Please arrive at <time dateTime={musicStarts.iso}>{musicStarts.label}</time> for music.</p>}
            <p>{venue}{address && <><br />{address}</>}</p>
            {address && (
              <a href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(venue + ', ' + address)}
                aria-label={`Get directions to ${venue}`}>
                Get directions
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
