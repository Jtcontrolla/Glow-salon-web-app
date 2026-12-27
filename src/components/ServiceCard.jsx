import Button from './Button'
import { Clock } from './Icons'
import { formatNaira } from '../data/services'

export default function ServiceCard({ service, compact = false }) {
  return (
    <article className={`service-card ${compact ? 'service-card-compact' : ''}`}>
      <div className="service-card-img">
        <img src={service.image} alt={service.name} loading="lazy" />
        <span className="service-card-tag">{service.category}</span>
      </div>
      <div className="service-card-body">
        <h3>{service.name}</h3>
        <p>{service.description}</p>
        <div className="service-card-meta">
          <span className="price">{formatNaira(service.price)}</span>
          <span className="duration"><Clock width={16} height={16} /> {service.duration}</span>
        </div>
        <Button to={`/book-appointment?service=${service.id}`} variant="outline" className="btn-block">
          Book this
        </Button>
      </div>
    </article>
  )
}
