import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Button from './Button'
import { Menu, Close } from './Icons'

export const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="Glow Salon home">
      <span className="logo-mark">G</span>
      <span className="logo-text">
        Glow <em>Salon</em>
        <small>Hair &amp; Beauty · Lagos</small>
      </span>
    </Link>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Stop the page scrolling behind the open mobile menu.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      <div className="topbar">Mon – Sat · 9 AM till evening · Lagos, Nigeria</div>
      <nav className={`navbar ${scrolled ? 'is-scrolled' : ''}`} aria-label="Main">
        <div className="container navbar-inner">
          <Logo />

          {/* Clicking any link inside closes the mobile menu. */}
          <ul className={`nav-links ${open ? 'is-open' : ''}`} id="main-menu" onClick={(e) => e.target.closest('a') && setOpen(false)}>
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li className="nav-links-cta">
              <Button to="/book-appointment" variant="dark">Book Appointment</Button>
            </li>
          </ul>

          <Button to="/book-appointment" variant="dark" className="navbar-cta">Book Appointment</Button>

          <button
            className="menu-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="main-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </nav>
      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}
    </>
  )
}
