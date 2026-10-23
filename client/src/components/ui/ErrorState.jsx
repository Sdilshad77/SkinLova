import { AlertTriangle } from 'lucide-react'
import Button from './Button'

export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-cream-200 bg-white px-6 py-14 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-500">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-ink-900">{title}</h3>
      {message && <p className="mt-1.5 max-w-md text-sm text-ink-500">{message}</p>}
      {onRetry && (
        <Button variant="secondary" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
