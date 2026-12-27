import Button from '../components/Button'
import ServiceCard from '../components/ServiceCard'
import Reveal from '../components/Reveal'
import { ArrowRight, Calendar, Clock, Heart, MapPin, Scissors, Shield, Sparkle, WhatsApp } from '../components/Icons'
import { popularSlugs } from '../data/services'
import { useServices } from '../lib/useServices'
import { ServiceCardSkeletons, LoadError } from '../components/ServiceStates'
import { openingHours, salon, whatsappLink } from '../data/salon'

const highlights = [
  { icon: Scissors, title: 'Skilled Stylists', text: 'Trained hands for every texture' },
  { icon: Sparkle, title: 'Quality Products', text: 'Gentle on hair and skin' },
  { icon: Calendar, title: 'Easy Booking', text: 'Request a slot in a minute' },
  { icon: Shield, title: 'Hygiene First', text: 'Clean tools, every client' },
]

const reasons = [
  {
    icon: Scissors,
    title: 'Experienced, caring stylists',
    text: 'From knotless braids to bridal glam, our team knows African hair and skin and takes time to get it right.',
  },
  {
    icon: Shield,
    title: 'Clean, calm and comfortable',
    text: 'Sanitised tools, fresh towels and a relaxing space, so you can sit back and enjoy your appointment.',
  },
  {
    icon: Heart,
    title: 'Honest, fair pricing',
    text: 'Clear prices in Naira before you sit down. No surprises, just great results that are worth it.',
  },
]

export default function Home() {
  const { services, loading, error, retry } = useServices()
  const popular = popularSlugs.map((slug) => services.find((s) => s.id === slug)).filter(Boolean)
  const preview = popular.length ? popular : services.slice(0, 3)

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy fade-up">
            <p className="eyebrow">Look good · Feel confident</p>
            <h1>Beauty that <em>glows</em> from you.</h1>
            <span className="rule" />
            <p className="lead">
              Braids, wigs, treatments, makeup and nails in Lagos. Expert care, honest prices and a
              chair that feels like yours.
            </p>
            <div className="hero-actions">
              <Button to="/book-appointment" variant="dark">Book Appointment <ArrowRight /></Button>
              <Button to="/services" variant="outline">View Services</Button>
            </div>
          </div>
          <div className="hero-media fade-in">
            <img src="/images/hero.jpg" alt="A Glow Salon stylist draping a client before her appointment" />
          </div>
        </div>
      </section>

      {/* Highlights strip */}
      <Reveal className="highlights">
        <div className="container highlights-grid">
          {highlights.map(({ icon: Icon, title, text }) => (
            <div className="highlight" key={title}>
              <span className="icon-circle"><Icon /></span>
              <div><h4>{title}</h4><p>{text}</p></div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Popular services */}
      <Reveal className="section">
        <div className="container split-head">
          <div>
            <p className="eyebrow">Popular services</p>
            <h2>Loved by our <em>clients</em></h2>
          </div>
          <Button to="/services" variant="link">See all services <ArrowRight /></Button>
        </div>
        <div className="container">
          {error ? (
            <LoadError message={error} onRetry={retry} />
          ) : (
            <div className="card-grid card-grid-3">
              {loading ? <ServiceCardSkeletons count={3} /> : preview.map((s) => <ServiceCard key={s.id} service={s} />)}
            </div>
          )}
        </div>
      </Reveal>

      {/* About preview */}
      <Reveal className="about-band">
        <div className="about-band-img">
          <img src="/images/interior.jpg" alt="Inside Glow Salon: black styling chairs and round mirrors" loading="lazy" />
        </div>
        <div className="about-band-copy">
          <p className="eyebrow">Welcome to Glow</p>
          <h2>Your style, <em>our passion.</em></h2>
          <p>
            Glow Salon is a Lagos hair and beauty studio for students, busy professionals, brides and
            anyone who loves to look their best. We blend skill with warmth, so every visit feels easy.
          </p>
          <Button to="/about" variant="outline-light">Our Story <ArrowRight /></Button>
        </div>
      </Reveal>

      {/* Why choose us */}
      <Reveal className="section section-cream">
        <div className="container center-head">
          <p className="eyebrow">Why choose us</p>
          <h2>Care you can <em>feel</em></h2>
        </div>
        <div className="container card-grid card-grid-3">
          {reasons.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="article" className="reason-card" key={title} delay={i * 120}>
              <span className="icon-circle icon-circle-lg"><Icon /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </Reveal>

      {/* Hours + location */}
      <Reveal className="section">
        <div className="container visit-grid">
          <div className="visit-card">
            <p className="eyebrow">Opening hours</p>
            <h2>Come <em>visit</em> us</h2>
            <ul className="hours-list">
              {openingHours.map((d) => (
                <li key={d.day} className={d.hours === 'Closed' ? 'closed' : ''}>
                  <span>{d.day}</span><span>{d.hours}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="visit-card visit-card-dark">
            <p className="eyebrow">Location</p>
            <h3><MapPin /> {salon.city}</h3>
            <p>Our full street address will be shared here soon. Message us on WhatsApp for directions.</p>
            <div className="visit-actions">
              <Button href={whatsappLink('Hello Glow Salon! Please send me directions to the salon.')} variant="whatsapp">
                <WhatsApp /> Get Directions
              </Button>
              <Button to="/contact" variant="outline-light"><Clock width={18} height={18} /> Contact Page</Button>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Booking CTA */}
      <Reveal className="cta-band">
        <div className="container cta-inner">
          <div>
            <p className="eyebrow">Ready for a fresh look?</p>
            <h2>Book your appointment <em>today</em></h2>
          </div>
          <Button to="/book-appointment" variant="light">Book Appointment <ArrowRight /></Button>
        </div>
      </Reveal>
    </>
  )
}
