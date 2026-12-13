import { AlertCircle } from 'lucide-react'
import { Button } from '../ui/Button'
import './ErrorState.css'

/**
 * ErrorState — displays an error message with optional retry action.
 *
 * Props:
 *   title   — string  (default: 'Something went wrong')
 *   message — string
 *   onRetry — function; if provided, shows a retry button
 *   inline  — boolean; reduces padding
 */
export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  inline = false,
}) {
  return (
    <div
      className={`error-state ${inline ? 'error-state--inline' : ''}`}
      role="alert"
      aria-live="assertive"
    >
      <span className="error-state__icon" aria-hidden="true">
        <AlertCircle size={24} strokeWidth={1.5} />
      </span>
      <h3 className="error-state__title">{title}</h3>
      {message && <p className="error-state__message">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="error-state__retry">
          Try again
        </Button>
      )}
    </div>
  )
}
