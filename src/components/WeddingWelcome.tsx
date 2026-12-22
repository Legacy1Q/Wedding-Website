import { homePhotos } from '../content/homePhotos'
import { wedding } from '../content/wedding'
import { WeddingCountdown } from './WeddingCountdown'

export function WeddingWelcome() {
  return (
    <section className="wedding-welcome" aria-labelledby="countdown-heading">
      <img className="wedding-welcome-background" src={homePhotos.countdown} alt="" loading="lazy" decoding="async" />
      <div className="wedding-welcome-inner" data-home-reveal>
        <h2 id="countdown-heading">Until we say I do</h2>
        <WeddingCountdown target={wedding.countdownTarget} />
        <span className="home-divider" aria-hidden="true">◇</span>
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
