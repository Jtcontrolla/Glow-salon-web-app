// Date and time helpers shared by the booking form and My Bookings.

// Hourly slots from 9 AM to 6 PM.
export const timeSlots = Array.from({ length: 10 }, (_, i) => {
  const hour = 9 + i
  const label = `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`
  return { value: `${String(hour).padStart(2, '0')}:00`, label, hour }
})

// Today's date as YYYY-MM-DD in the visitor's local time.
export const todayString = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// "2026-12-28" → "Monday, 28 December 2026"
export const prettyDate = (value, opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('en-NG', opts)

// "14:00" or "14:00:00" (from the database) → "2:00 PM"
export const timeLabel = (value) => {
  const hour = Number(String(value).slice(0, 2))
  const minutes = String(value).slice(3, 5) || '00'
  return `${hour % 12 === 0 ? 12 : hour % 12}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`
}
