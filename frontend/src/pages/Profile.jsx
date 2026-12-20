import { useState } from 'react'
import api, { errorMessage } from '../api/client'
import { useProfile } from '../context/UserContext'
import { ErrorMessage } from '../components/Feedback'
import { ResumeUpload } from "../components/Resume.jsx";
export default function Profile() {
  const { profile, setProfile } = useProfile()
  const [form, setForm] = useState({
    name: profile.name || '',
    branch: profile.branch || '',
    cgpa: profile.cgpa ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setSaved(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaved(false)

    const cgpa = Number(form.cgpa)
    if (form.cgpa === '' || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
      return setError('CGPA must be a number between 0 and 10')
    }

    setSaving(true)
    try {
      const { data } = await api.put('/users/me', form)
      setProfile(data)
      setSaved(true)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-3xl font-bold text-navy-900">Student profile</h1>
      <p className="mt-1 text-slate-500">Recruiters and eligibility checks use these details.</p>

      <form onSubmit={submit} className="card mt-6 space-y-5 p-6">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" className="input bg-slate-100" value={profile.email || '-'} disabled />
        </div>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" className="input" value={form.name} onChange={change} required />
        </div>
        <div>
          <label className="label" htmlFor="branch">Branch</label>
          <input id="branch" name="branch" className="input" placeholder="e.g. Computer Science" value={form.branch} onChange={change} required />
        </div>
        <div>
          <label className="label" htmlFor="cgpa">CGPA (0 - 10)</label>
          <input id="cgpa" name="cgpa" type="number" step="0.01" min="0" max="10" className="input" value={form.cgpa} onChange={change} required />
        </div>

        <ErrorMessage message={error} />
        {saved && (
          <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">Profile saved.</p>
        )}

        <button className="btn-primary w-full" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button>
      </form>
      <ResumeUpload />
    </div>
  )
}
