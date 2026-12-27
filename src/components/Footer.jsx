import { Link } from 'react-router-dom'
import { Logo, navLinks } from './Navbar'
import { Phone, Mail, MapPin, WhatsApp } from './Icons'
import { salon, openingHours, whatsappLink } from '../data/salon'
import { categories } from '../data/services'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>Hair, makeup and nail care in the heart of Lagos. Come as you are, leave glowing.</p>
          <a className="footer-whatsapp" href={whatsappLink()} target="_blank" rel="noreferrer">
            <WhatsApp /> Chat on WhatsApp
          </a>
        </div>

        <div>
          <h4>Pages</h4>
          <ul>
            {navLinks.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
            <li><Link to="/book-appointment">Book Appointment</Link></li>
          </ul>
        </div>

        <div>
          <h4>Services</h4>
          <ul>
            {categories.map((c) => <li key={c}><Link to="/services">{c}</Link></li>)}
          </ul>
        </div>

        <div>
          <h4>Contact</h4>
          <ul className="footer-contact">
            <li><MapPin width={18} height={18} /> {salon.city}</li>
            <li><Phone width={18} height={18} /> <a href={salon.phoneHref}>{salon.phone}</a></li>
            <li><Mail width={18} height={18} /> <a href={`mailto:${salon.email}`}>{salon.email}</a></li>
          </ul>
        </div>

        <div>
          <h4>Opening Hours</h4>
          <ul className="footer-hours">
            <li><span>Mon – Fri</span><span>9 AM – 6 PM</span></li>
            <li><span>Saturday</span><span>9 AM – 7 PM</span></li>
            <li><span>Sunday</span><span>{openingHours[6].hours}</span></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">© {new Date().getFullYear()} Glow Salon, Lagos. All rights reserved.</div>
      </div>
    </footer>
  )
}
