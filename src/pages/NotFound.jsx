import Button from '../components/Button'

export default function NotFound() {
  return (
    <section className="section not-found">
      <div className="container center-head">
        <p className="eyebrow">404</p>
        <h1>This page has <em>lost its glow</em></h1>
        <p className="center-intro">The page you are looking for does not exist.</p>
        <Button to="/" variant="dark">Back to Home</Button>
      </div>
    </section>
  )
}
