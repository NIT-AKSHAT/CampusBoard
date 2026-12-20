import { Link } from 'react-router-dom'
import { Show, SignInButton, SignUpButton } from '@clerk/react'
import { useProfile } from '../context/UserContext'

const features = [
  {
    icon: '🔍',
    title: 'Find the right job',
    text: 'Search by title or company and filter by location to find openings that fit you.',
  },
  {
    icon: '✅',
    title: 'Instant eligibility',
    text: 'Each job lists its minimum CGPA, and the server checks it when you apply.',
  },
  {
    icon: '📊',
    title: 'Track every application',
    text: 'See Pending, Accepted and Rejected updates in one place.',
  },
  {
    icon: '🏢',
    title: 'Built for recruiters',
    text: 'Post openings, review applicants and make decisions from one dashboard.',
  },
]

export default function Landing() {
  const { profile } = useProfile()

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:py-28">

          <span className="rounded-full bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-blue-200">
            Campus placement portal
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Your campus placements,{' '}
            <span className="text-blue-400">
              all in one board
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-blue-100">
            CampusBoard connects students with recruiters. Browse openings,
            apply in a click and follow your application status.
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">

            {/* Available to everyone */}
            <Link
              to="/jobs"
              className="btn-primary px-6 py-3"
            >
              Browse jobs
            </Link>

            {/* Logged-out users */}
            <Show when="signed-out">

              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Create account
                </button>
              </SignUpButton>

              <SignInButton mode="modal">
                <button
                  type="button"
                  className="rounded-lg px-6 py-3 text-sm font-semibold text-blue-200 hover:text-white"
                >
                  Sign in
                </button>
              </SignInButton>

            </Show>

            {/* Logged-in users */}
            <Show when="signed-in">

              {/* Recruiter */}
              {profile?.role === 'recruiter' && (
                <Link
                  to="/recruiter"
                  className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold hover:bg-white/10"
                >
                  Recruiter dashboard
                </Link>
              )}

              {/* Student */}
              {profile && profile.role !== 'recruiter' && (
                <Link
                  to="/applications"
                  className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold hover:bg-white/10"
                >
                  My applications
                </Link>
              )}

            </Show>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-6xl px-4 py-16">

        <h2 className="text-center text-2xl font-bold text-navy-900">
          Everything you need for placement season
        </h2>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {features.map((feature) => (
            <div
              key={feature.title}
              className="card p-6"
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-xl">
                {feature.icon}
              </div>

              <h3 className="font-semibold text-navy-900">
                {feature.title}
              </h3>

              <p className="mt-1 text-sm text-slate-600">
                {feature.text}
              </p>
            </div>
          ))}

        </div>
      </section>
    </div>
  )
}