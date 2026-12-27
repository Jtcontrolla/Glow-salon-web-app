import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout, { FieldError, FormAlert, PasswordInput } from '../components/AuthLayout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

function validate(v) {
  const errors = {}
  if (!v.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = 'Enter a valid email address, e.g. ada@example.com.'
  if (!v.password) errors.password = 'Please enter your password.'
  return errors
}

export default function LogIn() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  // Where to go afterwards: back to the page that sent them here (e.g. booking), otherwise Home.
  const from = useLocation().state?.from || '/'
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user && !submitting) return <Navigate to={from} replace />

  const onChange = (e) => {
    const next = { ...values, [e.target.name]: e.target.value }
    setValues(next)
    if (errors[e.target.name]) setErrors((p) => ({ ...p, [e.target.name]: validate(next)[e.target.name] }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus()
      return
    }
    setSubmitting(true)
    const result = await signIn({ email: values.email.trim(), password: values.password })
    setSubmitting(false)
    if (result.error) {
      setFormError(result.error)
      return
    }
    navigate(from, { replace: true, state: { flash: 'Welcome back! You are now logged in.' } })
  }

  const field = (name) => ({
    id: name, name, value: values[name], onChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title={<>Log <em>in</em></>}
      intro="Log in to book appointments and see your bookings."
      image="/images/makeup-portrait.jpg"
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <FormAlert message={formError} />
        <div className="field">
          <label htmlFor="email">Email</label>
          <input type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} />
          <FieldError name="email" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput autoComplete="current-password" placeholder="Your password" {...field('password')} />
          <FieldError name="password" errors={errors} />
        </div>
        <Button type="submit" variant="dark" className="btn-block btn-lg" disabled={submitting}>
          {submitting ? <><span className="spinner" aria-hidden /> Logging in…</> : 'Log In'}
        </Button>
        <p className="auth-switch">New to Glow Salon? <Link to="/signup" state={{ from }}>Create an account</Link></p>
      </form>
    </AuthLayout>
  )
}
