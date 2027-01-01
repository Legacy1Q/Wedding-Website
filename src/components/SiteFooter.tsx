import { wedding } from '../content/wedding'

export function SiteFooter() {
  return (
    <footer className="site-footer" id="wedding-contacts">
      <span className="footer-heart" aria-hidden="true">♡</span>
      <p className="footer-names">{wedding.groom} &amp; {wedding.bride}</p>
      <div className="footer-contacts">
        {wedding.contacts.map(({ role, phone, email }) => (
          <div key={role}>
            <h2>Contact the {role}</h2>
            <div className="footer-contact-links">
              <a href={`tel:+1${phone.replaceAll('-', '')}`}>{phone}</a>
              <span className="footer-email">
                <span aria-hidden="true">|</span>
                <a href={`mailto:${email}`}>{email}</a>
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className="footer-closing">With Love, Always.</p>
    </footer>
  )
}
