import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import BookingForm from '../components/BookingForm'
import { Clock, WhatsApp, Check } from '../components/Icons'
import { whatsappLink } from '../data/salon'

export default function BookAppointment() {
  const [params] = useSearchParams()

  return (
    <>
      <PageHeader
        eyebrow="Book Appointment"
        title="Reserve your chair"
        intro="Fill in the form below with your details and preferred time. We will confirm your appointment with you on WhatsApp."
        image="/images/stylist-bw.jpg"
      />

      <section className="section">
        <div className="container booking-layout">
          <div className="booking-main fade-up">
            <BookingForm initialService={params.get('service') || ''} />
          </div>

          <aside className="booking-aside fade-up" style={{ animationDelay: '120ms' }}>
            <h3>How it works</h3>
            <ol className="steps">
              <li><span>1</span> Choose your service, date and time.</li>
              <li><span>2</span> Send your request.</li>
              <li><span>3</span> Confirm with us on WhatsApp.</li>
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
