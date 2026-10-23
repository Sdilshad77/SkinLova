import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'

const variants = {
  primary:
    'bg-blush-600 text-white hover:bg-blush-700 shadow-sm shadow-blush-600/20',
  secondary:
    'bg-white text-ink-900 border border-cream-300 hover:border-blush-300 hover:text-blush-700',
  outline:
    'bg-transparent text-ink-900 border border-ink-900 hover:bg-ink-900 hover:text-white',
  ghost: 'bg-transparent text-ink-700 hover:bg-cream-100 hover:text-ink-900',
  dark: 'bg-ink-900 text-white hover:bg-ink-700',
  success: 'bg-mint-600 text-white hover:bg-mint-700',
  danger: 'bg-danger-500 text-white hover:bg-danger-600',
}

const sizes = {
  xs: 'h-7 px-3 text-xs gap-1',
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-7 text-base gap-2',
  icon: 'h-10 w-10',
}

const Button = forwardRef(
  ({ variant = 'primary', size = 'md', loading = false, icon: Icon, className = '', children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`btn-focus inline-flex items-center justify-center rounded-full font-medium tracking-tight transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          Icon && <Icon className="h-4 w-4" />
        )}
        {children}
      </button>
    )
  },
)
Button.displayName = 'Button'

export default Button
