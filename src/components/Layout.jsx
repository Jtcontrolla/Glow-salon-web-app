import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

const SITE = 'Glow Salon'
const pageTitles = {
  '/': `${SITE} · Hair & Beauty in Lagos`,
  '/services': `Services & Prices · ${SITE}`,
  '/book-appointment': `Book an Appointment · ${SITE}`,
  '/about': `About Us · ${SITE}`,
  '/contact': `Contact Us · ${SITE}`,
  '/signup': `Sign Up · ${SITE}`,
  '/login': `Log In · ${SITE}`,
  '/my-bookings': `My Bookings · ${SITE}`,
  '/admin': `Admin Dashboard · ${SITE}`,
}

export default function Layout() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const flash = state?.flash

  // Start each new page at the top, with its own browser-tab title.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = pageTitles[pathname] ?? `Page not found · ${SITE}`
  }, [pathname])

  // Clear the message from history so it doesn't come back on refresh.
  const dismissFlash = () => navigate(pathname, { replace: true, state: null })

  return (
    <>
      <Navbar />
      {flash && (
        <div className="flash" role="status">
          <div className="container flash-inner">
            <p>{flash}</p>
            <button type="button" onClick={dismissFlash} aria-label="Dismiss message">Close</button>
          </div>
        </div>
      )}
      <main key={pathname} className="page">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
