// Small shared pieces: loading spinner, error box, empty state, stat card

export function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500" role="status">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-accent" />
      <p className="mt-3 text-sm">{label}</p>
    </div>
  )
}

export function ErrorMessage({ message, onRetry }) {
  if (!message) return null
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 font-semibold underline">
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-2xl">📭</div>
      <h3 className="text-lg font-semibold text-navy-900">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

export function StatCard({ label, value, tone = 'blue' }) {
  const tones = {
    blue: 'text-accent',
    amber: 'text-amber-600',
    green: 'text-green-600',
    red: 'text-red-600',
  }
  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tones[tone]}`}>{value}</p>
    </div>
  )
}
