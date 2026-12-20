import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import JobCard from '../components/JobCard'
import { Spinner, ErrorMessage, EmptyState } from '../components/Feedback'
import { useProfile } from '../context/UserContext'

export default function Jobs() {
  const { profile } = useProfile()
  const [jobs, setJobs] = useState([])
  const [locations, setLocations] = useState([])
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Location dropdown options
  useEffect(() => {
    api.get('/jobs/locations').then((res) => setLocations(res.data)).catch(() => {})
  }, [])

  // Reload jobs when the search or location changes (small delay while typing)
  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await api.get('/jobs', { params: { search, location } })
        if (!cancelled) setJobs(data)
      } catch (err) {
        if (!cancelled) setError(errorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search, location])

  const profileIncomplete = profile?.role === 'student' && (profile.cgpa == null || !profile.branch)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-navy-900">Job openings</h1>
      <p className="mt-1 text-slate-500">Find your next opportunity.</p>

      {profileIncomplete && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
          <span>Complete your profile (CGPA and branch) so you can apply for jobs.</span>
          <Link to="/profile" className="btn-primary">Complete profile</Link>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          type="search"
          className="input"
          placeholder="Search by job title or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" value={location} onChange={(e) => setLocation(e.target.value)}>
          <option value="">All locations</option>
          {locations.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      <div className="mt-8">
        {loading ? (
          <Spinner label="Loading jobs..." />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : jobs.length === 0 ? (
          <EmptyState title="No jobs found" text="Try a different search or clear the location filter.">
            <button className="btn-secondary" onClick={() => { setSearch(''); setLocation('') }}>
              Clear filters
            </button>
          </EmptyState>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">{jobs.length} opening{jobs.length === 1 ? '' : 's'}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => <JobCard key={job._id} job={job} />)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
