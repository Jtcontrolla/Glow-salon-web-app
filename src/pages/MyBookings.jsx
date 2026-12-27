import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Button from '../components/Button'
import LoginRequired from '../components/LoginRequired'
import { LoadError } from '../components/ServiceStates'
import { Calendar, Clock } from '../components/Icons'
import { supabase } from '../lib/supabaseClient'
import { prettyDate, timeLabel, todayString } from '../lib/dates'
import { formatNaira, formatDuration } from '../data/services'
import { useAuth } from '../context/AuthContext'

const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

// Upcoming = today or later and still active. These are the ones a customer can cancel.
const isUpcoming = (b) => b.booking_date >= todayString() && (b.status === 'pending' || b.status === 'confirmed')

// Soonest upcoming first; then everything else, most recent first.
function sortBookings(list) {
  const key = (b) => `${b.booking_date} ${b.booking_time}`
  const upcoming = list.filter(isUpcoming).sort((a, b) => key(a).localeCompare(key(b)))
  const others = list.filter((b) => !isUpcoming(b)).sort((a, b) => key(b).localeCompare(key(a)))
  return { upcoming, others }
}

function cancelErrorMessage(error) {
  const msg = (error?.message || '').toLowerCase()
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return 'We could not reach our booking system. Check your connection and try again.'
  if (error?.code === 'P0001') return 'This booking can no longer be cancelled. Please contact us on WhatsApp.'
  return 'Sorry, we could not cancel this booking. Please try again, or contact us on WhatsApp.'
}

function BookingCard({ booking, onCancelled }) {
  const [confirming, setConfirming] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState('')
  const service = booking.services
  const upcoming = isUpcoming(booking)

  const cancel = async () => {
    setCancelling(true)
    setError('')
    const { error: rpcError } = await supabase.rpc('cancel_booking', { p_booking_id: booking.id })
    setCancelling(false)
    if (rpcError) {
      console.error('Cancel failed:', rpcError)
      setError(cancelErrorMessage(rpcError))
      return
    }
    setConfirming(false)
    onCancelled(booking.id)
  }

  return (
    <article className={`booking-card ${upcoming ? '' : 'is-past'}`}>
      <div className="booking-card-date">
        <span className="booking-card-day">{prettyDate(booking.booking_date, { day: 'numeric' })}</span>
        <span className="booking-card-month">{prettyDate(booking.booking_date, { month: 'short', year: 'numeric' })}</span>
      </div>

      <div className="booking-card-body">
        <div className="booking-card-top">
          <h3>{service?.name ?? 'Service'}</h3>
          <span className={`status status-${booking.status}`}>{statusLabels[booking.status] ?? booking.status}</span>
        </div>
        <ul className="booking-card-meta">
          <li><Calendar width={16} height={16} /> {prettyDate(booking.booking_date)}</li>
          <li><Clock width={16} height={16} /> {timeLabel(booking.booking_time)}{service && ` · ${formatDuration(service.duration_minutes)}`}</li>
          {service && <li className="booking-card-price">{formatNaira(service.price_naira)}</li>}
        </ul>
        {booking.notes && <p className="booking-card-notes">“{booking.notes}”</p>}

        {error && <div className="form-alert" role="alert">{error}</div>}

        {upcoming && (
          confirming ? (
            <div className="cancel-confirm" role="group" aria-label="Confirm cancellation">
              <p>Cancel this booking? This can't be undone.</p>
              <div className="cancel-confirm-actions">
                <Button type="button" variant="danger" className="btn-sm" onClick={cancel} disabled={cancelling}>
                  {cancelling ? <><span className="spinner" aria-hidden /> Cancelling…</> : 'Yes, cancel it'}
                </Button>
                <Button type="button" variant="outline" className="btn-sm" onClick={() => setConfirming(false)} disabled={cancelling}>
                  Keep booking
                </Button>
              </div>
            </div>
          ) : (
            <Button type="button" variant="outline" className="btn-sm booking-card-cancel" onClick={() => setConfirming(true)}>
              Cancel
            </Button>
          )
        )}
      </div>
    </article>
  )
}

function BookingsList() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('bookings')
      .select('id, booking_date, booking_time, notes, status, created_at, services ( name, price_naira, duration_minutes )')
      .eq('user_id', user.id)
      .then(({ data, error: fetchError }) => {
        if (cancelled) return
        if (fetchError) {
          console.error('Could not load bookings:', fetchError)
          setError('We could not load your bookings right now. Please check your connection and try again.')
        } else {
          setBookings(data)
          setError('')
        }
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [user.id, attempt])

  const retry = useCallback(() => { setLoading(true); setAttempt((n) => n + 1) }, [])
  const markCancelled = (id) => setBookings((list) => list.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)))

  if (loading) return <div className="booking-loading" role="status"><span className="spinner spinner-dark" aria-hidden /> Loading your bookings…</div>
  if (error) return <LoadError message={error} onRetry={retry} />

  if (bookings.length === 0) {
    return (
      <div className="empty-state fade-up">
        <span className="icon-circle icon-circle-lg"><Calendar /></span>
        <h2>No bookings <em>yet</em></h2>
        <p>When you book an appointment, it will appear here. Ready for a fresh look?</p>
        <div className="login-required-actions">
          <Button to="/book-appointment" variant="dark">Book an Appointment</Button>
          <Button to="/services" variant="outline">View Services</Button>
        </div>
      </div>
    )
  }

  const { upcoming, others } = sortBookings(bookings)
  return (
    <>
      <div className="bookings-group">
        <h2>Upcoming</h2>
        {upcoming.length ? (
          <div className="bookings-list">
            {upcoming.map((b) => <BookingCard key={b.id} booking={b} onCancelled={markCancelled} />)}
          </div>
        ) : (
          <p className="bookings-none">
            You have no upcoming appointments. <Link to="/book-appointment">Book one now</Link>.
          </p>
        )}
      </div>
      {others.length > 0 && (
        <div className="bookings-group">
          <h2>Past &amp; cancelled</h2>
          <div className="bookings-list">
            {others.map((b) => <BookingCard key={b.id} booking={b} onCancelled={markCancelled} />)}
          </div>
        </div>
      )}
    </>
  )
}

export default function MyBookings() {
  const { user, loading } = useAuth()
  const { pathname } = useLocation()

  let main
  if (loading) main = <div className="booking-loading" role="status"><span className="spinner spinner-dark" aria-hidden /> Loading…</div>
  else if (!user) {
    main = (
      <LoginRequired
        returnTo={pathname}
        title={<>Log in to see your <em>bookings</em></>}
        text="Log in or create a free account to see and manage your appointments."
      />
    )
  } else main = <BookingsList key={user.id} />

  return (
    <>
      <PageHeader
        eyebrow="My Bookings"
        title="Your appointments"
        intro="See your upcoming and past appointments, and cancel a booking if your plans change."
        image="/images/interior.jpg"
      />
      <section className="section">
        <div className="container my-bookings">{main}</div>
      </section>
    </>
  )
}
