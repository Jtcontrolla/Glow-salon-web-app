import PageHeader from '../components/PageHeader'
import ServiceCard from '../components/ServiceCard'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { ArrowRight } from '../components/Icons'
import { categories, services } from '../data/services'

const slug = (text) => text.toLowerCase().replace(/\s+/g, '-')

export default function Services() {
  return (
    <>
      <PageHeader
        eyebrow="Services & Prices"
        title="Beauty & care, all under one roof"
        intro="Clear prices in Naira and honest time estimates, so you can plan your visit. Pick a service and book in a minute."
        image="/images/braids-closeup.jpg"
      />

      <nav className="category-chips container" aria-label="Service categories">
        {categories.map((c) => <a key={c} href={`#${slug(c)}`} className="chip">{c}</a>)}
      </nav>

      {categories.map((cat) => (
        <Reveal className="section section-tight" id={slug(cat)} key={cat}>
          <div className="container">
            <div className="category-head">
              <h2>{cat}</h2>
              <span className="category-count">{services.filter((s) => s.category === cat).length} services</span>
            </div>
            <div className="card-grid card-grid-4">
              {services.filter((s) => s.category === cat).map((s) => <ServiceCard key={s.id} service={s} compact />)}
            </div>
          </div>
        </Reveal>
      ))}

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
