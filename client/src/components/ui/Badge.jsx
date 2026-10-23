const styles = {
  default: 'bg-cream-100 text-ink-700 border-cream-200',
  blush: 'bg-blush-100 text-blush-800 border-blush-200',
  mint: 'bg-mint-50 text-mint-700 border-mint-100',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-danger-50 text-danger-700 border-danger-100',
  dark: 'bg-ink-900 text-white border-ink-900',
  outline: 'bg-transparent text-ink-700 border-cream-300',
  navy: 'bg-sky-50 text-sky-700 border-sky-100',
}

export default function Badge({ variant = 'default', children, className = '', dot = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  )
}
