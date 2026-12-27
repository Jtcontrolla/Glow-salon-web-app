import Button from './Button'
import { Calendar } from './Icons'

// Shown instead of a page's content to visitors who are not logged in.
// returnTo: where to send them back to after logging in or signing up.
export default function LoginRequired({ returnTo, title, text }) {
  return (
    <div className="login-required fade-up">
      <span className="icon-circle icon-circle-lg"><Calendar /></span>
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="login-required-actions">
        <Button to="/login" state={{ from: returnTo }} variant="dark">Log In</Button>
        <Button to="/signup" state={{ from: returnTo }} variant="outline">Sign Up</Button>
      </div>
    </div>
  )
}
