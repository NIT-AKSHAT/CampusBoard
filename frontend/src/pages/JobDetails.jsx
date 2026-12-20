import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Show, SignInButton } from '@clerk/react'
import api, { errorMessage } from '../api/client'
import { useProfile } from '../context/UserContext'
import { Spinner, ErrorMessage } from '../components/Feedback'
import StatusBadge from '../components/StatusBadge'

export default function JobDetails() {
  const { id } = useParams()
  const { profile } = useProfile()
  const [job, setJob] = useState(null)
  const [existing, setExisting] = useState(null) // this student's application for the job, if any
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [applying, setApplying] = useState(false)
  const [applyError, setApplyError] = useState('')

  const isStudent = profile?.role === 'student'

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await api.get(`/jobs/${id}`)
        setJob(data)
      } catch (err) {
        setError(errorMessage(err))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  // Students: check whether they already applied
  useEffect(() => {
    if (!isStudent) return
    api
      .get('/applications/mine')
      .then(({ data }) => setExisting(data.find((a) => a.jobId?._id === id) || null))
      .catch(() => {})
  }, [isStudent, id])

  const apply = async () => {
    setApplying(true)
    setApplyError('')
    try {
      const { data } = await api.post(`/jobs/${id}/apply`)
      setExisting({ ...data, jobId: job })
    } catch (err) {
      setApplyError(errorMessage(err))
    } finally {
      setApplying(false)
    }
  }

  if (loading) return <Spinner label="Loading job..." />
  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <ErrorMessage message={error} />
        <Link to="/jobs" className="btn-secondary mt-4">Back to jobs</Link>
      </div>
    )
  }

  const profileDone = profile && profile.cgpa != null && profile.branch
  const eligible = profileDone && profile.cgpa >= job.minimumCGPA

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/jobs" className="text-sm font-medium text-accent hover:underline">← Back to jobs</Link>

      <div className="card mt-4 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-xl font-bold text-white">
            {job.company.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-navy-900">{job.title}</h1>
            <p className="text-slate-500">{job.company}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Info label="Location" value={job.location} />
          <Info label="Salary" value={job.salary || 'Not disclosed'} />
          <Info label="Minimum CGPA" value={job.minimumCGPA} />
        </div>

        <h2 className="mt-8 font-semibold text-navy-900">About the role</h2>
        <p className="mt-2 whitespace-pre-line text-slate-600">{job.description}</p>

        <div className="mt-8 border-t border-slate-200 pt-6">
          <Show when="signed-out">
            <p className="mb-3 text-sm text-slate-600">Sign in to apply for this job.</p>
            <SignInButton mode="modal"><button className="btn-primary">Sign in to apply</button></SignInButton>
          </Show>

          {profile?.role === 'recruiter' && (
            <p className="text-sm text-slate-500">You are signed in as a recruiter, so applying is disabled.</p>
          )}

          {isStudent && existing && (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">You applied for this job:</span>
              <StatusBadge status={existing.status} />
            </div>
          )}

          {isStudent && !existing && (
            <>
              {!profileDone && (
                <p className="mb-3 text-sm text-amber-700">
                  Please <Link to="/profile" className="font-semibold underline">complete your profile</Link> before applying.
                </p>
              )}
              {profileDone && !eligible && (
                <p className="mb-3 text-sm text-red-600">
                  Your CGPA ({profile.cgpa}) is below the minimum of {job.minimumCGPA}. You are not eligible.
                </p>
              )}
              <ErrorMessage message={applyError} />
              <button className="btn-primary mt-2" onClick={apply} disabled={applying || !profileDone || !eligible}>
                {applying ? 'Applying...' : 'Apply now'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 font-semibold text-navy-900">{value}</p>
    </div>
  )
}
