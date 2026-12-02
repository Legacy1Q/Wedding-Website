import { wedding } from '../content/wedding'
import { WeddingCountdown } from './WeddingCountdown'

const photos = import.meta.glob<string>(
  '../assets/countdown-photo.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default', query: '?url' },
)
const countdownPhoto = Object.values(photos)[0]

export function WeddingWelcome() {
  return (
    <section className="wedding-welcome" aria-labelledby="countdown-heading">
      <div className="wedding-welcome-inner">
        <h2 id="countdown-heading">Until we say I do</h2>
        <WeddingCountdown target={wedding.countdownTarget} />
        <div className="wedding-welcome-photo" aria-hidden={!countdownPhoto}>
          {countdownPhoto && (
            <img
              src={countdownPhoto}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
        </div>
        <h3>Welcome to Our Wedding</h3>
        <p>
          With grateful hearts, we invite you to celebrate the beginning of our marriage.
          We look forward to sharing this special day with our loved ones as we enter this
          new chapter of our lives together with God.
        </p>
      </div>
    </section>
  )
}
