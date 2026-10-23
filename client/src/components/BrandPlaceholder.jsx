export default function BrandPlaceholder({ className = '', label = 'SkinLova' }) {
  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br from-blush-100 via-cream-100 to-cream-200 ${className}`}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blush-200/60">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <g fill="#d96a5c">
              <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" />
              <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(72 12 12)" />
              <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(144 12 12)" />
              <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(216 12 12)" />
              <ellipse cx="12" cy="4.8" rx="2.9" ry="4.8" transform="rotate(288 12 12)" />
            </g>
            <circle cx="12" cy="12" r="2.8" fill="#d96a5c" />
          </svg>
        </div>
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-blush-700">
          {label}
        </span>
      </div>
    </div>
  )
}
