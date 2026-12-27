import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Only lets admins through. Everyone else (logged out or customers) goes to Home.
// The database rules (RLS) still protect the data even if someone gets past this.
export default function AdminRoute({ children }) {
  const { user, loading, profileReady, isAdmin } = useAuth()

  if (loading || (user && !profileReady)) {
    return (
      <section className="section">
        <div className="container booking-loading" role="status">
          <span className="spinner spinner-dark" aria-hidden /> Checking access…
        </div>
      </section>
    )
  }
  if (!user || !isAdmin) return <Navigate to="/" replace />
  return children
}
