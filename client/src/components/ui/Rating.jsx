import { Star, StarHalf } from 'lucide-react'

export default function Rating({ value = 0, size = 16, count, showLabel = true, className = '' }) {
  const normalized = Math.max(0, Math.min(5, Number(value) || 0))
  const full = Math.floor(normalized)
  const hasHalf = normalized - full >= 0.25

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center gap-0.5" aria-label={`${normalized} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => {
          if (i < full) {
            return <Star key={i} size={size} className="fill-amber-400 text-amber-400" />
          }
          if (i === full && hasHalf) {
            return <StarHalf key={i} size={size} className="fill-amber-400 text-amber-400" />
          }
          return <Star key={i} size={size} className="fill-cream-300 text-cream-300" />
        })}
      </div>
      {showLabel && count !== undefined && (
        <span className="text-sm text-ink-400">
          {normalized > 0 ? normalized.toFixed(1) : 'New'} ({count})
        </span>
      )}
      {showLabel && value !== undefined && count === undefined && normalized > 0 && (
        <span className="text-sm text-ink-400">{normalized.toFixed(1)}</span>
      )}
    </div>
  )
}
