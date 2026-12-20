import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { ErrorMessage } from '../components/Feedback'

export default function CreateJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', company: '', location: '', salary: '', minimumCGPA: '', description: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await api.post('/jobs', form)
      navigate('/recruiter')
    } catch (err) {
      setError(errorMessage(err))
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/recruiter" className="text-sm font-medium text-accent hover:underline">← Back to dashboard</Link>
      <h1 className="mt-3 text-3xl font-bold text-navy-900">Post a new job</h1>

      <form onSubmit={submit} className="card mt-6 space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="title">Job title *</label>
            <input id="title" name="title" className="input" value={form.title} onChange={change} required />
          </div>
          <div>
            <label className="label" htmlFor="company">Company *</label>
            <input id="company" name="company" className="input" value={form.company} onChange={change} required />
          </div>
          <div>
            <label className="label" htmlFor="location">Location *</label>
            <input id="location" name="location" className="input" placeholder="e.g. Bengaluru or Remote" value={form.location} onChange={change} required />
          </div>
          <div>
            <label className="label" htmlFor="salary">Salary</label>
            <input id="salary" name="salary" className="input" placeholder="e.g. 8 LPA" value={form.salary} onChange={change} />
          </div>
          <div>
            <label className="label" htmlFor="minimumCGPA">Minimum CGPA (0 - 10)</label>
            <input id="minimumCGPA" name="minimumCGPA" type="number" step="0.1" min="0" max="10" className="input" value={form.minimumCGPA} onChange={change} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="description">Description *</label>
          <textarea id="description" name="description" rows="6" className="input" value={form.description} onChange={change} required />
        </div>

        <ErrorMessage message={error} />
        <button className="btn-primary w-full" disabled={saving}>{saving ? 'Posting...' : 'Post job'}</button>
      </form>
    </div>
  )
}
