import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Show, SignInButton, UserButton } from '@clerk/react'
import { useProfile } from '../context/UserContext'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-white/15 text-white' : 'text-blue-100 hover:bg-white/10 hover:text-white'
  }`

export default function Navbar() {
  const { profile } = useProfile()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const links = [{ to: '/jobs', label: 'Jobs' }]
  if (profile?.role === 'student') {
    links.push({ to: '/applications', label: 'My Applications' }, { to: '/profile', label: 'Profile' })
  }
  if (profile?.role === 'recruiter') {
    links.push({ to: '/recruiter', label: 'Dashboard' }, { to: '/recruiter/jobs/new', label: 'Post a Job' })
  }

  return (
    <header className="sticky top-0 z-30 bg-navy-900 shadow">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white" onClick={close}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm">CB</span>
          CampusBoard
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {profile && (
            <span className="hidden rounded-full bg-white/10 px-3 py-1 text-xs font-semibold capitalize text-blue-100 sm:inline">
              {profile.role}
            </span>
          )}
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="btn-primary">Sign in</button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
          <button
            className="rounded-md p-2 text-white hover:bg-white/10 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav className="space-y-1 border-t border-white/10 px-4 pb-3 pt-2 md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass} onClick={close}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
