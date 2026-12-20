import { Navigate } from 'react-router-dom'
import { Show, SignInButton } from '@clerk/react'
import { useProfile } from '../context/UserContext'
import { Spinner, ErrorMessage } from './Feedback'

// Wraps pages that need a login (and optionally a specific role).
// The backend enforces all of this too - this only controls what the browser shows.
export default function ProtectedRoute({ role, children }) {
  const { profile, loading, error, reload } = useProfile()

  return (
    <>
      <Show when="signed-out">
        <div className="card mx-auto mt-16 max-w-md p-8 text-center">
          <h2 className="text-xl font-bold text-navy-900">Please sign in</h2>
          <p className="mt-2 text-sm text-slate-500">You need an account to view this page.</p>
          <SignInButton mode="modal">
            <button className="btn-primary mt-5">Sign in</button>
          </SignInButton>
        </div>
      </Show>

      <Show when="signed-in">
        {loading ? (
          <Spinner label="Loading your profile..." />
        ) : error ? (
          <div className="mx-auto mt-10 max-w-md">
            <ErrorMessage message={error} onRetry={reload} />
          </div>
        ) : role && profile?.role !== role ? (
          <Navigate to="/jobs" replace />
        ) : (
          children
        )}
      </Show>
    </>
  )
}
