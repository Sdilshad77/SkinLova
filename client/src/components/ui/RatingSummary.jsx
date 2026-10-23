import Rating from './Rating'

export default function RatingSummary({ reviews }) {
  if (!reviews || reviews.length === 0) return null

  const count = reviews.length
  const average = Number(
    (reviews.reduce((s, r) => s + r.rating, 0) / count).toFixed(1),
  )
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const num = reviews.filter((r) => r.rating === star).length
    return {
      star,
      num,
      pct: Math.round((num / count) * 100),
    }
  })

  return (
    <div className="grid gap-8 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="flex flex-col items-center gap-1 sm:border-r sm:border-cream-200 sm:pr-8">
        <div className="font-display text-5xl font-semibold text-ink-900">
          {average}
        </div>
        <Rating value={average} size={18} showLabel={false} />
        <p className="mt-1 text-sm text-ink-500">
          {count} {count === 1 ? 'review' : 'reviews'}
        </p>
      </div>
      <div className="flex-1 space-y-2">
        {distribution.map((item) => (
          <div key={item.star} className="flex items-center gap-3">
            <span className="w-8 shrink-0 text-sm font-medium text-ink-700">
              {item.star} ★
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full rounded-full bg-amber-400"
                style={{ width: `${item.pct}%` }}
              />
            </div>
            <span className="w-8 shrink-0 text-right text-xs text-ink-400">
              {item.num}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
