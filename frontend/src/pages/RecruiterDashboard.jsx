import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { Spinner, ErrorMessage, EmptyState, StatCard } from '../components/Feedback'

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [jobsRes, statsRes] = await Promise.all([api.get('/jobs/mine'), api.get('/users/stats')])
      setJobs(jobsRes.data)
      setStats(statsRes.data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const remove = async (job) => {
    if (!window.confirm(`Delete "${job.title}" at ${job.company}? Its applications will be deleted too.`)) return
    setDeletingId(job._id)
    setError('')
    try {
      await api.delete(`/jobs/${job._id}`)
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-navy-900">Recruiter dashboard</h1>
        <Link to="/recruiter/jobs/new" className="btn-primary">+ Post a job</Link>
      </div>

      {loading ? (
        <Spinner label="Loading dashboard..." />
      ) : (
        <>
          {stats && (
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label="Open jobs" value={stats.jobs} />
              <StatCard label="Total applicants" value={stats.applicants} />
              <StatCard label="Pending review" value={stats.pending} tone="amber" />
              <StatCard label="Accepted" value={stats.accepted} tone="green" />
            </div>
          )}

          <div className="mt-6"><ErrorMessage message={error} onRetry={load} /></div>

          <h2 className="mt-8 text-xl font-semibold text-navy-900">Your job openings</h2>
          <div className="mt-4">
            {jobs.length === 0 ? (
              <EmptyState title="You have not posted any jobs" text="Create your first opening to start receiving applications.">
                <Link to="/recruiter/jobs/new" className="btn-primary">Post a job</Link>
              </EmptyState>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => (
                  <div key={job._id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
                    <div className="min-w-0">
                      <Link to={`/jobs/${job._id}`} className="font-semibold text-navy-900 hover:text-accent">{job.title}</Link>
                      <p className="text-sm text-slate-500">{job.company} · {job.location} · Min CGPA {job.minimumCGPA}</p>
                      <p className="mt-1 text-xs font-medium text-accent-dark">
                        {job.applicantCount} applicant{job.applicantCount === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/recruiter/jobs/${job._id}/applicants`} className="btn-secondary">View applicants</Link>
                      <button className="btn-danger" onClick={() => remove(job)} disabled={deletingId === job._id}>
                        {deletingId === job._id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
