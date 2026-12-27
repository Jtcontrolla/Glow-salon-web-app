import PageHeader from '../components/PageHeader'
import ServiceCard from '../components/ServiceCard'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { ArrowRight } from '../components/Icons'
import { categories } from '../data/services'
import { useServices } from '../lib/useServices'
import { ServiceCardSkeletons, LoadError } from '../components/ServiceStates'

const slug = (text) => text.toLowerCase().replace(/\s+/g, '-')

export default function Services() {
  const { services, loading, error, retry } = useServices()
  // Show the known categories first, then any new category added in the database.
  const allCategories = [...new Set([...categories, ...services.map((s) => s.category)])]
  const shown = loading ? categories : allCategories.filter((c) => services.some((s) => s.category === c))

  return (
    <>
      <PageHeader
        eyebrow="Services & Prices"
        title="Beauty & care, all under one roof"
        intro="Clear prices in Naira and honest time estimates, so you can plan your visit. Pick a service and book in a minute."
        image="/images/braids-closeup.jpg"
      />

      <nav className="category-chips container" aria-label="Service categories">
        {shown.map((c) => <a key={c} href={`#${slug(c)}`} className="chip">{c}</a>)}
      </nav>

      {error && (
        <section className="section section-tight">
          <div className="container"><LoadError message={error} onRetry={retry} /></div>
        </section>
      )}

      {!error && shown.map((cat) => {
        const items = services.filter((s) => s.category === cat)
        return (
          <Reveal className="section section-tight" id={slug(cat)} key={cat}>
            <div className="container">
              <div className="category-head">
                <h2>{cat}</h2>
                {!loading && <span className="category-count">{items.length} {items.length === 1 ? 'service' : 'services'}</span>}
              </div>
              <div className="card-grid card-grid-4">
                {loading ? <ServiceCardSkeletons count={2} compact /> : items.map((s) => <ServiceCard key={s.id} service={s} compact />)}
              </div>
            </div>
          </Reveal>
        )
      })}

      <Reveal className="cta-band">
        <div className="container cta-inner">
          <div>
            <p className="eyebrow">Not sure what to choose?</p>
            <h2>Tell us your look, <em>we'll guide you</em></h2>
          </div>
          <Button to="/book-appointment" variant="light">Book Appointment <ArrowRight /></Button>
        </div>
      </Reveal>
    </>
  )
}
