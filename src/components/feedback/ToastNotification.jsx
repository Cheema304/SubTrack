import { useEffect } from 'react'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import './ToastNotification.css'

/**
 * ToastNotification — brief feedback message, auto-dismisses.
 *
 * Props:
 *   message   — string
 *   type      — 'success' | 'error' | 'info'  (default: 'info')
 *   onDismiss — function; called when dismissed or after duration
 *   duration  — number in ms  (default: 4000; 0 = no auto-dismiss)
 */
export function ToastNotification({ message, type = 'info', onDismiss, duration = 4000 }) {
  useEffect(() => {
    if (!duration || !onDismiss) return
    const timer = setTimeout(onDismiss, duration)
    return () => clearTimeout(timer)
  }, [duration, onDismiss])

  const icons = {
    success: <CheckCircle size={16} strokeWidth={2} />,
    error: <AlertCircle size={16} strokeWidth={2} />,
    info: <Info size={16} strokeWidth={2} />,
  }

  return (
    <div
      className={`toast toast--${type}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="toast__icon" aria-hidden="true">
        {icons[type]}
      </span>
      <p className="toast__message">{message}</p>
      {onDismiss && (
        <button
          type="button"
          className="toast__close"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={14} strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
