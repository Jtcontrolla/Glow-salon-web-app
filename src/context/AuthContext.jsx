import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

const NOT_CONFIGURED = 'Accounts are not connected yet. Add the Supabase keys to .env.local and restart the site.'

// Turn Supabase's technical errors into messages a customer understands.
export function friendlyAuthError(error) {
  const code = error?.code || ''
  const msg = (error?.message || '').toLowerCase()

  if (code === 'invalid_credentials' || msg.includes('invalid login credentials'))
    return 'Wrong email or password. Please try again.'
  if (code === 'user_already_exists' || code === 'email_exists' || msg.includes('already registered'))
    return 'An account with this email already exists. Try logging in instead.'
  if (code === 'email_not_confirmed' || msg.includes('email not confirmed'))
    return 'Please confirm your email first. Check your inbox for the link we sent you.'
  if (code === 'weak_password' || msg.includes('password should'))
    return 'That password is too weak. Use at least 6 characters, mixing letters and numbers.'
  if (code === 'email_address_invalid' || msg.includes('invalid format') || (msg.includes('email address') && msg.includes('invalid')))
    return 'That email address is not valid.'
  if (code.includes('rate_limit') || msg.includes('rate limit') || error?.status === 429)
    return 'Too many attempts. Please wait a minute and try again.'
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return 'We could not reach the server. Check your internet connection and try again.'
  return error?.message || 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  // The loaded profile, remembered together with whose it is.
  const [profileState, setProfileState] = useState({ userId: null, data: null })
  const [loading, setLoading] = useState(Boolean(supabase))
  const [profileVersion, setProfileVersion] = useState(0)

  // Keep track of who is logged in.
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  // Load the profile (name, phone, role) for the logged-in user.
  const userId = session?.user?.id
  useEffect(() => {
    if (!supabase || !userId) return
    let cancelled = false
    supabase
      .from('profiles')
      .select('full_name, phone, role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setProfileState({ userId, data: data ?? null })
      })
    return () => { cancelled = true }
  }, [userId, profileVersion])

  // Call after changing the profile so the new name/phone show everywhere.
  const refreshProfile = () => setProfileVersion((n) => n + 1)

  const signUp = async ({ fullName, phone, email, password }) => {
    if (!supabase) return { error: NOT_CONFIGURED }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      // Saved on the user, and copied into the profiles table by the sign-up trigger.
      options: { data: { full_name: fullName, phone } },
    })
    if (error) return { error: friendlyAuthError(error) }
    // With email confirmation on, Supabase hides "already used" by returning a user with no identities.
    if (data.user && data.user.identities?.length === 0)
      return { error: friendlyAuthError({ code: 'user_already_exists' }) }
    return { needsConfirmation: !data.session }
  }

  const signIn = async ({ email, password }) => {
    if (!supabase) return { error: NOT_CONFIGURED }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error ? { error: friendlyAuthError(error) } : {}
  }

  const signOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }

  const user = session?.user ?? null
  const profile = user && profileState.userId === user.id ? profileState.data : null
  // True once we know the logged-in user's profile (and so their role).
  const profileReady = !user || profileState.userId === user.id
  const isAdmin = profile?.role === 'admin'
  const fullName = profile?.full_name || user?.user_metadata?.full_name || ''
  const firstName = fullName.trim().split(/\s+/)[0] || user?.email?.split('@')[0] || ''

  return (
    <AuthContext.Provider value={{ user, profile, profileReady, isAdmin, firstName, loading, signUp, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
