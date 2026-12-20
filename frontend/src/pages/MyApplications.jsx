import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { Spinner, ErrorMessage, EmptyState, StatCard } from '../components/Feedback'
import StatusBadge from '../components/StatusBadge'

export default function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/applications/mine')
      setApplications(data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const count = (status) => applications.filter((a) => a.status === status).length

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-navy-900">My applications</h1>

      {loading ? (
        <Spinner label="Loading applications..." />
      ) : error ? (
        <div className="mt-6"><ErrorMessage message={error} onRetry={load} /></div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total" value={applications.length} />
            <StatCard label="Pending" value={count('Pending')} tone="amber" />
            <StatCard label="Accepted" value={count('Accepted')} tone="green" />
            <StatCard label="Rejected" value={count('Rejected')} tone="red" />
          </div>

          <div className="mt-8">
            {applications.length === 0 ? (
              <EmptyState title="No applications yet" text="Browse the job board and apply for your first opening.">
                <Link to="/jobs" className="btn-primary">Browse jobs</Link>
              </EmptyState>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div key={app._id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                      <Link to={`/jobs/${app.jobId?._id}`} className="font-semibold text-navy-900 hover:text-accent">
                        {app.jobId?.title}
                      </Link>
                      <p className="text-sm text-slate-500">
                        {app.jobId?.company} · {app.jobId?.location}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Applied on {new Date(app.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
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
