import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({ value, onChange, max, min = 1, size = 'md' }) {
  const clamp = (v) => {
    const n = Math.max(min, Math.min(max ?? Infinity, v))
    return n
  }

  const sizing = size === 'sm' ? 'h-9 w-8' : 'h-11 w-10'
  const btnSizing = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'

  return (
    <div className="inline-flex items-center rounded-full border border-cream-300 bg-white">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        className={`btn-focus flex ${btnSizing} items-center justify-center rounded-l-full text-ink-700 transition-colors hover:text-blush-700 disabled:opacity-40 disabled:hover:text-ink-700`}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <div className={`flex ${sizing} items-center justify-center text-center text-sm font-semibold text-ink-900`}>
        {value}
      </div>
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={max !== undefined && value >= max}
        className={`btn-focus flex ${btnSizing} items-center justify-center rounded-r-full text-ink-700 transition-colors hover:text-blush-700 disabled:opacity-40 disabled:hover:text-ink-700`}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}
