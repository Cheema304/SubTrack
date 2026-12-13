import './LoadingState.css'

/**
 * LoadingState — displays a spinner with an accessible status message.
 *
 * Props:
 *   message — string  (default: 'Loading…')
 *   size    — 'sm' | 'md' | 'lg'  (default: 'md')
 *   inline  — boolean; reduces padding for use inside panels
 */
export function LoadingState({ message = 'Loading…', size = 'md', inline = false }) {
  return (
    <div
      className={`loading-state loading-state--${size} ${inline ? 'loading-state--inline' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <span className="loading-state__spinner" aria-hidden="true" />
      <span className="loading-state__message">{message}</span>
    </div>
  )
}
