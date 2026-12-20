import { Link } from 'react-router-dom'

export default function JobCard({ job }) {
  return (
    <div className="card flex flex-col p-5 transition hover:border-blue-300 hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-800 font-bold text-white">
          {job.company.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-navy-900">{job.title}</h3>
          <p className="truncate text-sm text-slate-500">{job.company}</p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-accent-dark">📍 {job.location}</span>
        {job.salary && (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">💰 {job.salary}</span>
        )}
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
          Min CGPA {job.minimumCGPA}
        </span>
      </div>

      <Link to={`/jobs/${job._id}`} className="btn-primary mt-5">
        View details
      </Link>
    </div>
  )
}
