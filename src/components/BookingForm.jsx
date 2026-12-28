import { useEffect, useState } from 'react'
import Button from './Button'
import { Check, WhatsApp } from './Icons'
import { LoadError } from './ServiceStates'
import { categories, formatNaira } from '../data/services'
import { whatsappLink } from '../data/salon'
import { supabase } from '../lib/supabaseClient'
import { useServices } from '../lib/useServices'
import { useAuth } from '../context/AuthContext'
import { timeSlots, todayString, prettyDate } from '../lib/dates'

// Times already taken (by anyone) on a date, as "HH:MM". Uses a database function because
// customers can't read other people's bookings. Returns null if it can't be checked.
async function fetchTakenTimes(date) {
  const { data, error } = await supabase.rpc('get_taken_slots', { p_date: date })
  if (error) {
    console.warn('Could not check taken time slots:', error)
    return null
  }
  return new Set((data ?? []).map((row) => String(typeof row === 'object' ? Object.values(row)[0] : row).slice(0, 5)))
}

function FieldError({ name, errors }) {
  return errors[name] ? <p className="field-error" id={`${name}-error`}>{errors[name]}</p> : null
}

function validate(values, services, takenTimes = new Set()) {
  const errors = {}
  const today = todayString()

  if (!values.fullName.trim()) errors.fullName = 'Please enter your full name.'
  else if (values.fullName.trim().length < 3) errors.fullName = 'Your name looks too short.'

  const digits = values.phone.replace(/[\s()-]/g, '')
  if (!digits) errors.phone = 'Please enter your phone number.'
  else if (!/^(\+?234|0)\d{10}$/.test(digits)) errors.phone = 'Enter a valid Nigerian number, e.g. 0803 123 4567.'

  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address, e.g. ada@example.com.'

  if (!values.service || !services.some((s) => s.id === values.service)) errors.service = 'Please choose a service.'

  if (!values.date) errors.date = 'Please choose a date.'
  else if (values.date < today) errors.date = 'This date has passed. Please choose today or a future date.'
  else if (new Date(`${values.date}T00:00:00`).getDay() === 0) errors.date = 'We are closed on Sundays. Please pick another day.'

  if (!values.time) errors.time = 'Please choose a time.'
  else if (takenTimes.has(values.time)) errors.time = 'That time is already booked. Please choose another time.'
  else if (values.date === today) {
    const slot = timeSlots.find((t) => t.value === values.time)
    if (slot && slot.hour <= new Date().getHours()) errors.time = 'That time has already passed today. Please pick a later slot.'
  }

  return errors
}

// Explain database errors in plain words.
function friendlySaveError(error) {
  const msg = (error?.message || '').toLowerCase()
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return 'We could not reach our booking system. Please check your internet connection and try again.'
  if (error?.code === 'PGRST301' || msg.includes('jwt'))
    return 'Your login has expired. Please log out, log in again and resubmit.'
  if (error?.code === '42501' || msg.includes('row-level security'))
    return 'We could not save this booking. Please make sure the date is today or later and that you are still logged in.'
  if (error?.code === '23505')
    return 'Sorry, someone has just booked that time. Please choose another time.'
  if (error?.code === '23514')
    return 'That date or time is not available. We take bookings Monday to Saturday, on the hour from 9 AM to 6 PM.'
  if (error?.code === '23503')
    return 'That service is no longer available. Please refresh the page and choose another one.'
  return 'Sorry, we could not save your booking. Please try again, or message us on WhatsApp.'
}

const blankAppointment = { service: '', date: '', time: '', notes: '' }

export default function BookingForm({ initialService = '' }) {
  const { user, profile, refreshProfile } = useAuth()
  const { services, loading: servicesLoading, error: servicesError, retry } = useServices()

  const contactFrom = (p) => ({
    fullName: p?.full_name || user.user_metadata?.full_name || '',
    phone: p?.phone || user.user_metadata?.phone || '',
    email: user.email || '',
  })

  const [values, setValues] = useState({ ...blankAppointment, ...contactFrom(profile), service: initialService })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [booking, setBooking] = useState(null)

  // Taken time slots for the chosen date (checked once a date and service are picked).
  const [slots, setSlots] = useState({ date: '', times: new Set(), checking: false })
  const [slotsVersion, setSlotsVersion] = useState(0)
  const canCheckSlots = Boolean(values.date && values.service && values.date >= todayString())
  useEffect(() => {
    if (!canCheckSlots) return
    let cancelled = false
    const date = values.date
    setSlots((prev) => ({ ...prev, checking: true }))
    fetchTakenTimes(date).then((times) => {
      if (!cancelled) setSlots({ date, times: times ?? new Set(), checking: false })
    })
    return () => { cancelled = true }
  }, [canCheckSlots, values.date, slotsVersion])
  const takenTimes = canCheckSlots && slots.date === values.date ? slots.times : new Set()
  const now = new Date()
  const isPastSlot = (t) => values.date === todayString() && t.hour <= now.getHours()
  const freeSlots = timeSlots.filter((t) => !takenTimes.has(t.value) && !isPastSlot(t))

  // The profile may finish loading after the form appears: fill in any fields still empty.
  const [filledFrom, setFilledFrom] = useState(profile)
  if (profile !== filledFrom) {
    setFilledFrom(profile)
    const c = contactFrom(profile)
    setValues((v) => ({ ...v, fullName: v.fullName || c.fullName, phone: v.phone || c.phone }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    const next = { ...values, [name]: value }
    setValues(next)
    // Re-check a field once it has already shown an error, so the message clears as it is fixed.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: validate(next, services, takenTimes)[name] }))
  }

  const handleBlur = (e) => {
    const { name } = e.target
    if (name === 'notes') return
    setErrors((prev) => ({ ...prev, [name]: validate(values, services, takenTimes)[name] }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaveError('')
    const found = validate(values, services, takenTimes)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(Object.keys(found)[0])?.focus()
      return
    }

    const service = services.find((s) => s.id === values.service)
    setSubmitting(true)

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        user_id: user.id,
        service_id: service.dbId,
        booking_date: values.date,
        booking_time: values.time,
        notes: values.notes.trim() || null,
      })
      .select('id, status')
      .single()

    if (error) {
      console.error('Booking could not be saved:', error)
      setSubmitting(false)
      setSaveError(friendlySaveError(error))
      if (error.code === '23505') {
        // Someone took the slot first: refresh the list and ask for a new time.
        setValues((v) => ({ ...v, time: '' }))
        setSlotsVersion((n) => n + 1)
      }
      return
    }

    // Keep the profile up to date if the customer changed their name or phone here.
    const fullName = values.fullName.trim()
    const phone = values.phone.trim()
    if (fullName !== (profile?.full_name || '') || phone !== (profile?.phone || '')) {
      const { error: profileError } = await supabase.from('profiles').update({ full_name: fullName, phone }).eq('id', user.id)
      if (profileError) console.warn('Booking saved, but the profile was not updated:', profileError)
      else refreshProfile()
    }

    setSubmitting(false)
    setBooking({ ...values, id: data.id, status: data.status, serviceInfo: service })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (booking) {
    const time = timeSlots.find((t) => t.value === booking.time)?.label
    const message =
      `Hello Glow Salon! I just booked online (reference #${booking.id}).\n` +
      `Name: ${booking.fullName}\nService: ${booking.serviceInfo.name}\n` +
      `Date: ${prettyDate(booking.date)}\nTime: ${time}`

    return (
      <div className="confirmation fade-up" role="status">
        <div className="confirmation-icon"><Check width={30} height={30} /></div>
        <h2>Thank you, {booking.fullName.split(' ')[0]}!</h2>
        <p>
          Your booking request has been received. Our team will confirm your appointment
          shortly. You can also message us on WhatsApp with your reference number.
        </p>
        <dl className="summary">
          <div><dt>Reference</dt><dd>#{booking.id}</dd></div>
          <div><dt>Status</dt><dd className="status-pill">Pending confirmation</dd></div>
          <div><dt>Service</dt><dd>{booking.serviceInfo.name}</dd></div>
          <div><dt>Price</dt><dd>{formatNaira(booking.serviceInfo.price)}</dd></div>
          <div><dt>Date</dt><dd>{prettyDate(booking.date)}</dd></div>
          <div><dt>Time</dt><dd>{time}</dd></div>
          <div><dt>Duration</dt><dd>{booking.serviceInfo.duration}</dd></div>
          <div><dt>Phone</dt><dd>{booking.phone}</dd></div>
          {booking.notes.trim() && <div className="summary-wide"><dt>Notes</dt><dd>{booking.notes}</dd></div>}
        </dl>
        <div className="confirmation-actions">
          <Button href={whatsappLink(message)} variant="whatsapp"><WhatsApp /> Message us on WhatsApp</Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => { setBooking(null); setValues((v) => ({ ...v, ...blankAppointment })); setErrors({}); setSlotsVersion((n) => n + 1) }}
          >
            Book another appointment
          </Button>
        </div>
      </div>
    )
  }

  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      {saveError && <div className="form-alert" role="alert">{saveError}</div>}

      <fieldset>
        <legend>Your details</legend>
        <div className="field">
          <label htmlFor="fullName">Full name <span className="req">*</span></label>
          <input type="text" autoComplete="name" maxLength={100} placeholder="e.g. Adaeze Okafor" {...field('fullName')} />
          <FieldError name="fullName" errors={errors} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="phone">Phone number <span className="req">*</span></label>
            <input type="tel" autoComplete="tel" maxLength={30} placeholder="0803 123 4567" {...field('phone')} />
            <FieldError name="phone" errors={errors} />
          </div>
          <div className="field">
            <label htmlFor="email">Email <span className="req">*</span></label>
            <input type="email" autoComplete="email" {...field('email')} readOnly title="This is the email on your account" />
            <p className="field-hint">The email on your account.</p>
            <FieldError name="email" errors={errors} />
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Your appointment</legend>
        <div className="field">
          <label htmlFor="service">Service <span className="req">*</span></label>
          {servicesError ? (
            <LoadError message={servicesError} onRetry={retry} />
          ) : (
            <select {...field('service')} disabled={servicesLoading}>
              <option value="">{servicesLoading ? 'Loading services…' : 'Choose a service…'}</option>
              {[...new Set([...categories, ...services.map((s) => s.category)])].map((cat) => {
                const items = services.filter((s) => s.category === cat)
                return items.length ? (
                  <optgroup key={cat} label={cat}>
                    {items.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {formatNaira(s.price)} · {s.duration}
                      </option>
                    ))}
                  </optgroup>
                ) : null
              })}
            </select>
          )}
          <FieldError name="service" errors={errors} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="date">Date <span className="req">*</span></label>
            <input type="date" min={todayString()} {...field('date')} />
            <FieldError name="date" errors={errors} />
          </div>
          <div className="field">
            <label htmlFor="time">Time <span className="req">*</span></label>
            <select {...field('time')}>
              <option value="">{slots.checking ? 'Checking availability…' : 'Choose a time…'}</option>
              {timeSlots.map((t) => {
                const taken = takenTimes.has(t.value)
                const past = isPastSlot(t)
                return (
                  <option key={t.value} value={t.value} disabled={taken || past}>
                    {t.label}{taken ? ' — booked' : past ? ' — passed' : ''}
                  </option>
                )
              })}
            </select>
            {canCheckSlots && !slots.checking && !errors.time && (
              <p className="field-hint">
                {freeSlots.length === 0
                  ? 'No times left on this day. Please choose another date.'
                  : takenTimes.size > 0 ? 'Times already booked are greyed out.' : 'All times are free on this day.'}
              </p>
            )}
            <FieldError name="time" errors={errors} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="notes">Notes <span className="optional">(optional)</span></label>
          <textarea rows={4} maxLength={1000} placeholder="Hair length, colour preferences, event date…" {...field('notes')} />
        </div>
      </fieldset>

      <Button type="submit" variant="dark" className="btn-block btn-lg" disabled={submitting || servicesLoading}>
        {submitting ? <><span className="spinner" aria-hidden /> Saving your booking…</> : 'Book Appointment'}
      </Button>
      <p className="form-note">Fields marked <span className="req">*</span> are required. We will confirm your appointment with you.</p>
    </form>
  )
}
