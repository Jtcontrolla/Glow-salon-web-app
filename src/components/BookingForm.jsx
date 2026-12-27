import { useState } from 'react'
import Button from './Button'
import { Check, WhatsApp } from './Icons'
import { services, categories, getServiceById, formatNaira } from '../data/services'
import { whatsappLink } from '../data/salon'

// Hourly slots from 9 AM to 6 PM.
export const timeSlots = Array.from({ length: 10 }, (_, i) => {
  const hour = 9 + i
  const label = `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`
  return { value: `${String(hour).padStart(2, '0')}:00`, label, hour }
})

// Today's date as YYYY-MM-DD in the visitor's local time.
const todayString = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const prettyDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('en-NG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

function FieldError({ name, errors }) {
  return errors[name] ? <p className="field-error" id={`${name}-error`}>{errors[name]}</p> : null
}

const emptyForm = { fullName: '', phone: '', email: '', service: '', date: '', time: '', notes: '' }

function validate(values) {
  const errors = {}
  const today = todayString()

  if (!values.fullName.trim()) errors.fullName = 'Please enter your full name.'
  else if (values.fullName.trim().length < 3) errors.fullName = 'Your name looks too short.'

  const digits = values.phone.replace(/[\s()-]/g, '')
  if (!digits) errors.phone = 'Please enter your phone number.'
  else if (!/^(\+?234|0)\d{10}$/.test(digits)) errors.phone = 'Enter a valid Nigerian number, e.g. 0803 123 4567.'

  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address, e.g. ada@example.com.'

  if (!values.service) errors.service = 'Please choose a service.'

  if (!values.date) errors.date = 'Please choose a date.'
  else if (values.date < today) errors.date = 'This date has passed. Please choose today or a future date.'
  else if (new Date(`${values.date}T00:00:00`).getDay() === 0) errors.date = 'We are closed on Sundays. Please pick another day.'

  if (!values.time) errors.time = 'Please choose a time.'
  else if (values.date === today) {
    const slot = timeSlots.find((t) => t.value === values.time)
    if (slot && slot.hour <= new Date().getHours()) errors.time = 'That time has already passed today. Please pick a later slot.'
  }

  return errors
}

export default function BookingForm({ initialService = '' }) {
  const [values, setValues] = useState({ ...emptyForm, service: getServiceById(initialService) ? initialService : '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    const next = { ...values, [name]: value }
    setValues(next)
    // Re-check a field once it has already shown an error, so the message clears as it is fixed.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: validate(next)[name] }))
  }

  const handleBlur = (e) => {
    const { name } = e.target
    if (name === 'notes') return
    setErrors((prev) => ({ ...prev, [name]: validate(values)[name] }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(Object.keys(found)[0])?.focus()
      return
    }
    // No backend yet: simulate a short wait, then show the summary. Nothing is saved.
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setBooking({ ...values, serviceInfo: getServiceById(values.service) })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 1200)
  }

  if (booking) {
    const time = timeSlots.find((t) => t.value === booking.time)?.label
    const message =
      `Hello Glow Salon! I'd like to book an appointment.\n` +
      `Name: ${booking.fullName}\nService: ${booking.serviceInfo.name}\n` +
      `Date: ${prettyDate(booking.date)}\nTime: ${time}\nPhone: ${booking.phone}` +
      (booking.notes.trim() ? `\nNotes: ${booking.notes.trim()}` : '')

    return (
      <div className="confirmation fade-up" role="status">
        <div className="confirmation-icon"><Check width={30} height={30} /></div>
        <h2>Thank you, {booking.fullName.split(' ')[0]}!</h2>
        <p>
          Your appointment request is ready. Please send it to us on WhatsApp so our team can
          confirm your slot. We have not reserved it yet.
        </p>
        <dl className="summary">
          <div><dt>Service</dt><dd>{booking.serviceInfo.name}</dd></div>
          <div><dt>Price</dt><dd>{formatNaira(booking.serviceInfo.price)}</dd></div>
          <div><dt>Duration</dt><dd>{booking.serviceInfo.duration}</dd></div>
          <div><dt>Date</dt><dd>{prettyDate(booking.date)}</dd></div>
          <div><dt>Time</dt><dd>{time}</dd></div>
          <div><dt>Name</dt><dd>{booking.fullName}</dd></div>
          <div><dt>Phone</dt><dd>{booking.phone}</dd></div>
          <div><dt>Email</dt><dd>{booking.email}</dd></div>
          {booking.notes.trim() && <div className="summary-wide"><dt>Notes</dt><dd>{booking.notes}</dd></div>}
        </dl>
        <div className="confirmation-actions">
          <Button href={whatsappLink(message)} variant="whatsapp"><WhatsApp /> Confirm on WhatsApp</Button>
          <Button variant="outline" type="button" onClick={() => { setBooking(null); setValues(emptyForm); setErrors({}) }}>
            Make another request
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
      <fieldset>
        <legend>Your details</legend>
        <div className="field">
          <label htmlFor="fullName">Full name <span className="req">*</span></label>
          <input type="text" autoComplete="name" placeholder="e.g. Adaeze Okafor" {...field('fullName')} />
          <FieldError name="fullName" errors={errors} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="phone">Phone number <span className="req">*</span></label>
            <input type="tel" autoComplete="tel" placeholder="0803 123 4567" {...field('phone')} />
            <FieldError name="phone" errors={errors} />
          </div>
          <div className="field">
            <label htmlFor="email">Email <span className="req">*</span></label>
            <input type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} />
            <FieldError name="email" errors={errors} />
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Your appointment</legend>
        <div className="field">
          <label htmlFor="service">Service <span className="req">*</span></label>
          <select {...field('service')}>
            <option value="">Choose a service…</option>
            {categories.map((cat) => (
              <optgroup key={cat} label={cat}>
                {services.filter((s) => s.category === cat).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {formatNaira(s.price)} · {s.duration}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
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
              <option value="">Choose a time…</option>
              {timeSlots.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <FieldError name="time" errors={errors} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="notes">Notes <span className="optional">(optional)</span></label>
          <textarea rows={4} placeholder="Hair length, colour preferences, event date…" {...field('notes')} />
        </div>
      </fieldset>

      <Button type="submit" variant="dark" className={`btn-block btn-lg ${submitting ? 'is-loading' : ''}`} disabled={submitting}>
        {submitting ? <><span className="spinner" aria-hidden /> Sending request…</> : 'Request Appointment'}
      </Button>
      <p className="form-note">Fields marked <span className="req">*</span> are required. This is a request only — we will confirm with you on WhatsApp.</p>
    </form>
  )
}
