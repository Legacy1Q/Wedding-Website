import { Link } from 'react-router-dom'

export function PlaceholderPage({ title, message }: { title: string; message: string }) {
  return (
    <section className="placeholder">
      <h1>{title}</h1>
      <p>{message}</p>
      <Link to="/">Return to the invitation</Link>
    </section>
  )
}
