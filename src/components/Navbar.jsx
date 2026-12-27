import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import Button from './Button'
import { Menu, Close } from './Icons'
import { useAuth } from '../context/AuthContext'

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
  const { user, firstName, isAdmin, loading, signOut } = useAuth()
  const navigate = useNavigate()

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

  const handleLogOut = async () => {
    setOpen(false)
    await signOut()
    navigate('/', { state: { flash: 'You have been logged out. See you soon!' } })
  }

  const navClass = ({ isActive }) => (isActive ? 'active' : '')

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
                <NavLink to={link.to} end={link.to === '/'} className={navClass}>{link.label}</NavLink>
              </li>
            ))}

            {/* Account links inside the mobile menu */}
            {!loading && (user ? (
              <>
                {isAdmin && <li className="nav-links-auth"><NavLink to="/admin" className={navClass}>Admin</NavLink></li>}
                <li className="nav-links-auth"><NavLink to="/my-bookings" className={navClass}>My Bookings</NavLink></li>
                <li className="nav-links-auth">
                  <span className="nav-greeting">Hi, <strong>{firstName}</strong></span>
                  <Button variant="outline" type="button" onClick={handleLogOut}>Log out</Button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-links-auth"><NavLink to="/login" className={navClass}>Log in</NavLink></li>
                <li className="nav-links-auth"><NavLink to="/signup" className={navClass}>Sign up</NavLink></li>
              </>
            ))}

            <li className="nav-links-cta">
              <Button to="/book-appointment" variant="dark">Book Appointment</Button>
            </li>
          </ul>

          {/* Account links on desktop */}
          {!loading && (
            <div className="nav-auth">
              {user ? (
                <>
                  <span className="nav-greeting">Hi, <strong>{firstName}</strong></span>
                  {isAdmin && <NavLink to="/admin" className={({ isActive }) => `nav-auth-link nav-admin-link ${isActive ? 'active' : ''}`}>Admin</NavLink>}
                  <NavLink to="/my-bookings" className={({ isActive }) => `nav-auth-link ${isActive ? 'active' : ''}`}>My Bookings</NavLink>
                  <Button variant="outline" type="button" className="btn-sm" onClick={handleLogOut}>Log out</Button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={({ isActive }) => `nav-auth-link ${isActive ? 'active' : ''}`}>Log in</NavLink>
                  <Button to="/signup" variant="outline" className="btn-sm">Sign up</Button>
                </>
              )}
            </div>
          )}

          <Button to="/book-appointment" variant="dark" className="navbar-cta">Book Now</Button>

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
