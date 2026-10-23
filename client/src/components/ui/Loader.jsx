export function Spinner({ className = '' }) {
  return (
    <div
      className={`inline-block h-6 w-6 animate-spin rounded-full border-2 border-blush-200 border-t-blush-600 ${className}`}
      role="status"
      aria-label="Loading"
    />
  )
}

export function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <Spinner className="h-9 w-9" />
      <p className="text-sm text-ink-400">{label}</p>
    </div>
  )
}
