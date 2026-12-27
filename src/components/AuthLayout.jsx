import { useState } from 'react'

// Split layout shared by the Sign Up and Log In pages: photo on one side, form card on the other.
export default function AuthLayout({ eyebrow, title, intro, image, children }) {
  return (
    <section className="auth">
      <div className="auth-media fade-in">
        <img src={image} alt="" />
        <div className="auth-media-caption">
          <p className="eyebrow">Glow Salon · Lagos</p>
          <p>Hair, makeup and nails, with care you can feel.</p>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-card fade-up">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          {intro && <p className="auth-intro">{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  )
}

export function FieldError({ name, errors }) {
  return errors[name] ? <p className="field-error" id={`${name}-error`}>{errors[name]}</p> : null
}

export function FormAlert({ message }) {
  return message ? <div className="form-alert" role="alert">{message}</div> : null
}

// Password input with a Show/Hide button.
export function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="password-input">
      <input type={visible ? 'text' : 'password'} {...props} />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}
