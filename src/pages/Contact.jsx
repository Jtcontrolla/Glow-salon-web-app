import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { Mail, MapPin, Phone, WhatsApp, Clock } from '../components/Icons'
import { openingHours, salon, whatsappLink } from '../data/salon'

export default function Contact() {
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="We'd love to hear from you"
        intro="Questions about a style, prices or availability? Call, email or send us a quick WhatsApp message."
        image="/images/nail-salon.jpg"
      />

      <Reveal className="section">
        <div className="container contact-grid">
          <div className="contact-cards">
            <a className="contact-card" href={salon.phoneHref}>
              <span className="icon-circle"><Phone /></span>
              <div><h4>Phone</h4><p>{salon.phone}</p></div>
            </a>
            <a className="contact-card" href={`mailto:${salon.email}`}>
              <span className="icon-circle"><Mail /></span>
              <div><h4>Email</h4><p>{salon.email}</p></div>
            </a>
            <div className="contact-card">
              <span className="icon-circle"><MapPin /></span>
              <div><h4>Address</h4><p>{salon.address}</p></div>
            </div>
            <Button href={whatsappLink()} variant="whatsapp" className="btn-block btn-lg">
              <WhatsApp /> Chat with us on WhatsApp
            </Button>
          </div>

          <div className="visit-card">
            <p className="eyebrow"><Clock width={16} height={16} /> Opening hours</p>
            <h2>When to <em>find us</em></h2>
            <ul className="hours-list">
              {openingHours.map((d) => (
                <li key={d.day} className={`${d.hours === 'Closed' ? 'closed' : ''} ${d.day === todayName ? 'today' : ''}`}>
                  <span>{d.day}{d.day === todayName && <small> · Today</small>}</span><span>{d.hours}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <Reveal className="section section-tight">
        <div className="container">
          <div className="map-placeholder" role="img" aria-label="Map placeholder">
            <MapPin width={40} height={40} />
            <h3>Map coming soon</h3>
            <p>We will add a Google Map here once our exact Lagos address is confirmed.</p>
          </div>
        </div>
      </Reveal>
    </>
  )
}
