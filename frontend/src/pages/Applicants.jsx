import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { Spinner, ErrorMessage, EmptyState } from '../components/Feedback'
import StatusBadge from '../components/StatusBadge'
import { ResumeDownload } from "../components/Resume";
export default function Applicants() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get(`/jobs/${id}/applications`)
      setJob(data.job)
      setApplications(data.applications)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const setStatus = async (appId, status) => {
    setUpdatingId(appId)
    setError('')
    try {
      const { data } = await api.patch(`/applications/${appId}/status`, { status })
      setApplications((list) => list.map((a) => (a._id === appId ? { ...a, status: data.status } : a)))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/recruiter" className="text-sm font-medium text-accent hover:underline">← Back to dashboard</Link>

      {loading ? (
        <Spinner label="Loading applicants..." />
      ) : !job ? (
        <div className="mt-6"><ErrorMessage message={error} onRetry={load} /></div>
      ) : (
        <>
          <h1 className="mt-3 text-3xl font-bold text-navy-900">Applicants</h1>
          <p className="text-slate-500">{job.title} · {job.company} · Min CGPA {job.minimumCGPA}</p>

          <div className="mt-6"><ErrorMessage message={error} /></div>

          <div className="mt-4">
            {applications.length === 0 ? (
              <EmptyState title="No applicants yet" text="Students who apply for this job will appear here." />
            ) : (
              <div className="card overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Branch</th>
                      <th className="px-4 py-3">CGPA</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applications.map((app) => (
                      <tr key={app._id}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-navy-900">{app.studentId?.name}</p>
                          <p className="text-xs text-slate-500">{app.studentId?.email}</p>
                          <td className="px-4 py-3">

  <p className="font-medium text-navy-900">
    {app.studentId?.name}
  </p>

  <p className="text-xs text-slate-500">
    {app.studentId?.email}
  </p>

  <ResumeDownload id={app._id} />

</td>
                        </td>
                        <td className="px-4 py-3">{app.studentId?.branch}</td>
                        <td className="px-4 py-3">{app.studentId?.cgpa}</td>
                        <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              className="btn-primary px-3 py-1.5"
                              disabled={updatingId === app._id || app.status === 'Accepted'}
                              onClick={() => setStatus(app._id, 'Accepted')}
                            >
                              Accept
                            </button>
                            <button
                              className="btn-danger"
                              disabled={updatingId === app._id || app.status === 'Rejected'}
                              onClick={() => setStatus(app._id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
