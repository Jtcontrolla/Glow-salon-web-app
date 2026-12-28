import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout, { FieldError, FormAlert, PasswordInput } from '../components/AuthLayout'
import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

const empty = { fullName: '', phone: '', email: '', password: '' }

function validate(v) {
  const errors = {}
  if (!v.fullName.trim()) errors.fullName = 'Please enter your full name.'
  else if (v.fullName.trim().length < 3) errors.fullName = 'Your name looks too short.'

  const digits = v.phone.replace(/[\s()-]/g, '')
  if (!digits) errors.phone = 'Please enter your phone number.'
  else if (!/^(\+?234|0)\d{10}$/.test(digits)) errors.phone = 'Enter a valid Nigerian number, e.g. 0803 123 4567.'

  if (!v.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = 'Enter a valid email address, e.g. ada@example.com.'

  if (!v.password) errors.password = 'Please create a password.'
  else if (v.password.length < 6) errors.password = 'Your password must be at least 6 characters.'
  return errors
}

export default function SignUp() {
  const { user, signUp } = useAuth()
  const navigate = useNavigate()
  // Where to go afterwards: back to the page that sent them here (e.g. booking), otherwise Home.
  const from = useLocation().state?.from || '/'
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user && !submitting) return <Navigate to={from} replace />

  const onChange = (e) => {
    const next = { ...values, [e.target.name]: e.target.value }
    setValues(next)
    if (errors[e.target.name]) setErrors((p) => ({ ...p, [e.target.name]: validate(next)[e.target.name] }))
  }
  const onBlur = (e) => setErrors((p) => ({ ...p, [e.target.name]: validate(values)[e.target.name] }))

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
    const result = await signUp({
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      password: values.password,
    })
    setSubmitting(false)
    if (result.error) {
      setFormError(result.error)
      return
    }
    const firstName = values.fullName.trim().split(/\s+/)[0]
    navigate(from, {
      replace: true,
      state: {
        flash: result.needsConfirmation
          ? `Welcome, ${firstName}! We've sent a confirmation link to ${values.email.trim()}. Open it, then log in.`
          : `Welcome to Glow Salon, ${firstName}! Your account is ready.`,
      },
    })
  }

  const field = (name) => ({
    id: name, name, value: values[name], onChange, onBlur,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  return (
    <AuthLayout
      eyebrow="Create an account"
      title={<>Join <em>Glow</em></>}
      intro="Sign up to book faster and keep track of your appointments."
      image="/images/braids-woman.jpg"
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <FormAlert message={formError} />
        <div className="field">
          <label htmlFor="fullName">Full name</label>
          <input type="text" autoComplete="name" maxLength={100} placeholder="e.g. Adaeze Okafor" {...field('fullName')} />
          <FieldError name="fullName" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone number</label>
          <input type="tel" autoComplete="tel" maxLength={30} placeholder="0803 123 4567" {...field('phone')} />
          <FieldError name="phone" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} />
          <FieldError name="email" errors={errors} />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput autoComplete="new-password" placeholder="At least 6 characters" {...field('password')} />
          <FieldError name="password" errors={errors} />
        </div>
        <Button type="submit" variant="dark" className="btn-block btn-lg" disabled={submitting}>
          {submitting ? <><span className="spinner" aria-hidden /> Creating account…</> : 'Sign Up'}
        </Button>
        <p className="auth-switch">Already have an account? <Link to="/login" state={{ from }}>Log in</Link></p>
      </form>
    </AuthLayout>
  )
}
