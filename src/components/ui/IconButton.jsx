import './IconButton.css'

/**
 * IconButton — an icon-only button with an accessible label.
 *
 * Props:
 *   label     — string (required; used as aria-label and title)
 *   variant   — 'default' | 'ghost' | 'destructive'  (default: 'ghost')
 *   size      — 'sm' | 'md' | 'lg'                   (default: 'md')
 *   disabled  — boolean
 *   onClick   — function
 *   className — additional class names
 *   children  — icon element (e.g. a Lucide icon)
 */
export function IconButton({
  label,
  variant = 'ghost',
  size = 'md',
  disabled = false,
  onClick,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'icon-btn',
    `icon-btn--${variant}`,
    `icon-btn--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type="button"
      className={classes}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      title={label}
      {...rest}
    >
      {children}
    </button>
  )
}
