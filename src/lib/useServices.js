import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { toService } from '../data/services'

// Services rarely change, so load them once and share the result between pages.
let cache = null
let pending = null

async function fetchServices() {
  if (!supabase) throw new Error('The website is not connected to the database yet.')
  const { data, error } = await supabase
    .from('services')
    .select('id, slug, category, name, description, duration_minutes, price_naira')
    .order('id')
  if (error) throw error
  return data.map(toService)
}

function loadServices() {
  if (cache) return Promise.resolve(cache)
  if (!pending) {
    pending = fetchServices()
      .then((list) => { cache = list; return list })
      .finally(() => { pending = null })
  }
  return pending
}

// Returns { services, loading, error, retry }.
export function useServices() {
  const [services, setServices] = useState(cache ?? [])
  const [loading, setLoading] = useState(!cache)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (cache) return
    let cancelled = false
    loadServices()
      .then((list) => { if (!cancelled) { setServices(list); setError(null) } })
      .catch((err) => {
        console.error('Could not load services:', err)
        if (!cancelled) setError('We could not load our services right now. Please check your connection and try again.')
      })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [attempt])

  const retry = useCallback(() => {
    setLoading(true)
    setError(null)
    setAttempt((n) => n + 1)
  }, [])

  return { services, loading, error, retry }
}
