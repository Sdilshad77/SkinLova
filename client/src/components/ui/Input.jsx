import { forwardRef } from 'react'

const Input = forwardRef(
  (
    {
      label,
      error,
      required,
      hint,
      className = '',
      inputClassName = '',
      icon: Icon,
      rightElement,
      id,
      ...props
  },
    ref,
  ) => {
    const inputId = id || props.name
    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-ink-700"
          >
            {label}
            {required && <span className="ml-0.5 text-blush-600">*</span>}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-400" />
          )}
            <input
              ref={ref}
              id={inputId}
              className={`btn-focus h-11 w-full rounded-xl border bg-white px-4 text-sm text-ink-900 placeholder:text-ink-400 transition-colors duration-200 focus:border-blush-400 focus:ring-2 focus:ring-blush-200 ${
                error ? 'border-danger-500' : 'border-cream-300'
              } ${Icon ? 'pl-10' : ''} ${rightElement ? 'pr-11' : ''} ${inputClassName}`}
              {...props}
            />
              {rightElement && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2">{rightElement}</span>
              )}
        </div>
        {error ? (
          <p className="mt-1.5 text-xs text-danger-600">{error}</p>
        ) : hint ? (
          <p className="mt-1.5 text-xs text-ink-400">{hint}</p>
        ) : null}
      </div>
    )
  },
)
Input.displayName = 'Input'

export default Input
