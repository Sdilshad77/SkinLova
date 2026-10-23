import { Check, X } from 'lucide-react'
import { STATUS_STEPS, ORDER_STATUS_LABELS } from '../../lib/utils'

export default function OrderStatusStepper({ status }) {
  const normalized = status === 'cancelled' ? 'cancelled' : status
  const isCancelled = normalized === 'cancelled'
  const currentIndex = STATUS_STEPS.indexOf(isCancelled ? 'confirmed' : status)

  if (isCancelled) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-danger-50 px-3 py-1.5 text-sm font-medium text-danger-700">
        <X className="h-4 w-4" />
        Cancelled
      </div>
    )
  }

  return (
    <div className="flex w-full max-w-md items-center">
      {['confirmed', 'processing', 'shipped', 'delivered'].map((step, i) => {
        const isDone = i <= currentIndex
        const isLast = i === STATUS_STEPS.length - 1
        return (
          <div key={step} className="flex flex-1 items-center">
            <div className="flex flex-col items-center" style={{ minWidth: 0 }}>
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors ${
                  isDone
                    ? 'border-mint-600 bg-mint-600 text-white'
                    : 'border-cream-300 bg-white text-ink-300'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={`mt-1.5 hidden whitespace-nowrap text-[11px] font-medium sm:block ${
                  isDone ? 'text-mint-700' : 'text-ink-400'
                }`}
              >
                {ORDER_STATUS_LABELS[step]}
              </span>
            </div>
            {!isLast && (
              <div
                className={`mx-1 h-0.5 flex-1 rounded-full transition-colors ${
                  i < currentIndex ? 'bg-mint-600' : 'bg-cream-300'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
