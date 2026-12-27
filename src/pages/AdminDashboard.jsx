import { useCallback, useEffect, useMemo, useState } from 'react'
import Button from '../components/Button'
import { LoadError } from '../components/ServiceStates'
import { Calendar, Clock, Check } from '../components/Icons'
import { supabase } from '../lib/supabaseClient'
import { prettyDate, timeLabel, todayString } from '../lib/dates'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']
const statusLabel = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const isActive = (b) => b.status === 'pending' || b.status === 'confirmed'

// Upcoming first (soonest at the top), then past bookings (most recent first).
function sortBookings(list, today) {
  const key = (b) => `${b.booking_date} ${b.booking_time}`
  const upcoming = list.filter((b) => b.booking_date >= today).sort((a, b) => key(a).localeCompare(key(b)))
  const past = list.filter((b) => b.booking_date < today).sort((a, b) => key(b).localeCompare(key(a)))
  return [...upcoming, ...past]
}

function statusErrorMessage(error) {
  const msg = (error?.message || '').toLowerCase()
  if (msg.includes('failed to fetch') || msg.includes('network')) return 'No connection. Status not saved.'
  if (error?.code === '23505') return 'Another active booking already has this date and time.'
  if (error?.code === '42501' || error?.code === 'PGRST116') return 'Not allowed. Check that your account is an admin.'
  return 'Could not save. Please try again.'
}

function StatusSelect({ booking, onSaved }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const change = async (e) => {
    const status = e.target.value
    setSaving(true)
    setError('')
    setSaved(false)
    const { data, error: updateError } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', booking.id)
      .select('status')
      .single()
    setSaving(false)
    if (updateError) {
      console.error('Status update failed:', updateError)
      setError(statusErrorMessage(updateError))
      return
    }
    onSaved(booking.id, data.status)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="status-cell">
      <select
        className={`status-select status-${booking.status}`}
        value={booking.status}
        onChange={change}
        disabled={saving}
        aria-label={`Status for booking #${booking.id}`}
      >
        {STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
      </select>
      {saving && <span className="spinner spinner-dark" aria-label="Saving" />}
      {saved && <span className="status-saved"><Check width={16} height={16} /> Saved</span>}
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}

export default function AdminDashboard() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    let cancelled = false
    supabase
      .from('bookings')
      .select('id, booking_date, booking_time, status, notes, created_at, services ( name ), profiles ( full_name, phone )')
      .then(({ data, error: fetchError }) => {
        if (cancelled) return
        if (fetchError) {
          console.error('Could not load bookings:', fetchError)
          setError('We could not load the bookings. Please check your connection and try again.')
        } else {
          setBookings(data)
          setError('')
        }
        setLoading(false)
      })
    return () => { cancelled = true }
  }, [attempt])

  const refresh = useCallback(() => { setLoading(true); setAttempt((n) => n + 1) }, [])
  const updateStatus = (id, status) => setBookings((list) => list.map((b) => (b.id === id ? { ...b, status } : b)))

  const today = todayString()
  const summary = useMemo(() => ({
    today: bookings.filter((b) => b.booking_date === today && b.status !== 'cancelled').length,
    upcoming: bookings.filter((b) => b.booking_date >= today && isActive(b)).length,
    total: bookings.length,
  }), [bookings, today])

  const shown = useMemo(() => sortBookings(
    bookings.filter((b) =>
      (!dateFilter || b.booking_date === dateFilter) &&
      (statusFilter === 'all' || b.status === statusFilter)),
    today,
  ), [bookings, dateFilter, statusFilter, today])

  const filtersOn = dateFilter || statusFilter !== 'all'

  return (
    <section className="section admin">
      <div className="container">
        <div className="admin-head fade-up">
          <div>
            <p className="eyebrow">Admin</p>
            <h1>Bookings <em>dashboard</em></h1>
          </div>
          <Button type="button" variant="outline" onClick={refresh} disabled={loading}>
            {loading ? <><span className="spinner spinner-dark" aria-hidden /> Loading…</> : 'Refresh'}
          </Button>
        </div>

        {error ? (
          <LoadError message={error} onRetry={refresh} />
        ) : (
          <>
            <div className="summary-cards fade-up">
              <button type="button" className="summary-card" onClick={() => { setDateFilter(today); setStatusFilter('all') }}>
                <span className="icon-circle"><Calendar /></span>
                <span className="summary-number">{loading ? '–' : summary.today}</span>
                <span className="summary-label">Today's bookings</span>
              </button>
              <div className="summary-card">
                <span className="icon-circle"><Clock /></span>
                <span className="summary-number">{loading ? '–' : summary.upcoming}</span>
                <span className="summary-label">Upcoming (pending &amp; confirmed)</span>
              </div>
              <button type="button" className="summary-card" onClick={() => { setDateFilter(''); setStatusFilter('all') }}>
                <span className="icon-circle"><Check /></span>
                <span className="summary-number">{loading ? '–' : summary.total}</span>
                <span className="summary-label">Total bookings</span>
              </button>
            </div>

            <div className="admin-filters">
              <div className="field">
                <label htmlFor="filter-date">Date</label>
                <input id="filter-date" type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="filter-status">Status</label>
                <select id="filter-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All statuses</option>
                  {STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                </select>
              </div>
              <div className="admin-filter-actions">
                <Button type="button" variant="outline" className="btn-sm" onClick={() => setDateFilter(today)}>Today</Button>
                {filtersOn && (
                  <Button type="button" variant="link" onClick={() => { setDateFilter(''); setStatusFilter('all') }}>Clear filters</Button>
                )}
              </div>
              <p className="admin-count">{loading ? 'Loading…' : `Showing ${shown.length} of ${bookings.length}`}</p>
            </div>

            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="table-message"><span className="spinner spinner-dark" aria-hidden /> Loading bookings…</td></tr>
                  ) : shown.length === 0 ? (
                    <tr><td colSpan={6} className="table-message">{filtersOn ? 'No bookings match these filters.' : 'No bookings yet.'}</td></tr>
                  ) : (
                    shown.map((b) => (
                      <tr key={b.id} className={b.booking_date === today ? 'is-today' : b.booking_date < today ? 'is-past' : ''}>
                        <td data-label="Customer">
                          <strong>{b.profiles?.full_name || 'Unknown'}</strong>
                          {b.notes && <span className="table-notes" title={b.notes}>“{b.notes}”</span>}
                        </td>
                        <td data-label="Phone">
                          {b.profiles?.phone ? <a href={`tel:${b.profiles.phone.replace(/\s/g, '')}`}>{b.profiles.phone}</a> : '—'}
                        </td>
                        <td data-label="Service">{b.services?.name ?? '—'}</td>
                        <td data-label="Date">
                          {prettyDate(b.booking_date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                          {b.booking_date === today && <span className="today-tag">Today</span>}
                        </td>
                        <td data-label="Time">{timeLabel(b.booking_time)}</td>
                        <td data-label="Status"><StatusSelect booking={b} onSaved={updateStatus} /></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
