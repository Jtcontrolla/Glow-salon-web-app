import { useLocation, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import BookingForm from '../components/BookingForm'
import LoginRequired from '../components/LoginRequired'
import { Clock, WhatsApp, Check } from '../components/Icons'
import { whatsappLink } from '../data/salon'
import { useAuth } from '../context/AuthContext'

export default function BookAppointment() {
  const [params] = useSearchParams()
  const { pathname, search } = useLocation()
  const { user, loading } = useAuth()

  let main
  if (loading) {
    main = <div className="booking-loading" role="status"><span className="spinner spinner-dark" aria-hidden /> Loading…</div>
  } else if (!user) {
    main = (
      <LoginRequired
        returnTo={pathname + search}
        title={<>Log in to <em>book</em></>}
        text="To book an appointment, please log in or create a free account. It only takes a minute, and you can keep track of your bookings."
      />
    )
  } else {
    main = <BookingForm key={user.id} initialService={params.get('service') || ''} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Book Appointment"
        title="Reserve your chair"
        intro="Choose your service and a time that suits you. Our team will confirm your appointment."
        image="/images/stylist-bw.jpg"
      />

      <section className="section">
        <div className="container booking-layout">
          <div className="booking-main fade-up">{main}</div>

          <aside className="booking-aside fade-up" style={{ animationDelay: '120ms' }}>
            <h3>How it works</h3>
            <ol className="steps">
              <li><span>1</span> Log in or create an account.</li>
              <li><span>2</span> Choose your service, date and time.</li>
              <li><span>3</span> We confirm your appointment.</li>
            </ol>
            <div className="aside-block">
              <h4><Clock width={18} height={18} /> Booking hours</h4>
              <p>Slots from 9 AM to 6 PM, Monday to Saturday. We are closed on Sundays.</p>
            </div>
            <div className="aside-block">
              <h4><Check width={18} height={18} /> Good to know</h4>
              <p>Please arrive 10 minutes early. For braids, come with clean, detangled hair.</p>
            </div>
            <a className="btn btn-whatsapp btn-block" href={whatsappLink()} target="_blank" rel="noreferrer">
              <WhatsApp /> Prefer to chat? WhatsApp us
            </a>
          </aside>
        </div>
      </section>
    </>
  )
}
