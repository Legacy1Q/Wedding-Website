import { wedding } from '../content/wedding'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span className="footer-heart" aria-hidden="true">♡</span>
      <p className="footer-names">{wedding.groom} &amp; {wedding.bride}</p>
      <div className="footer-contacts">
        {wedding.contacts.map(({ role, phone, email }) => (
          <div key={role}>
            <h2>Contact the {role}</h2>
            <div className="footer-contact-links">
              <a href={`tel:+1${phone.replaceAll('-', '')}`}>{phone}</a>
              <a href={`mailto:${email}`}>{email}</a>
            </div>
          </div>
        ))}
      </div>
      <p className="footer-closing">With Love, Always.</p>
    </footer>
  )
}
