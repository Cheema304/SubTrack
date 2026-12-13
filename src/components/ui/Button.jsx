import './Button.css'

/**
 * Button — shared action component.
 *
 * Props:
 *   variant   — 'primary' | 'secondary' | 'ghost' | 'destructive'  (default: 'primary')
 *   size      — 'sm' | 'md' | 'lg'                                  (default: 'md')
 *   disabled  — boolean
 *   isLoading — boolean; replaces children with a spinner label
 *   type      — 'button' | 'submit' | 'reset'                       (default: 'button')
 *   onClick   — function
 *   className — additional class names
 *   children  — button content
 *   All other native button attributes are forwarded.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  isLoading = false,
  type = 'button',
  onClick,
  className = '',
  children,
  ...rest
}) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, className].filter(Boolean).join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      onClick={onClick}
      aria-disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading ? (
        <>
          <span className="btn__spinner" aria-hidden="true" />
          <span>Loading…</span>
        </>
      ) : (
        children
      )}
    </button>
  )
}
