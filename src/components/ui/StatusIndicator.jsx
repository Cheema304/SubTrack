import './StatusIndicator.css'

/**
 * StatusIndicator — displays subscription status as a small labelled badge.
 *
 * Props:
 *   status — 'active' | 'paused' | 'cancelled'
 */
export function StatusIndicator({ status }) {
  const labels = {
    active: 'Active',
    paused: 'Paused',
    cancelled: 'Cancelled',
  }

  const label = labels[status] ?? status

  return (
    <span className={`status-indicator status-indicator--${status}`} aria-label={`Status: ${label}`}>
      <span className="status-indicator__dot" aria-hidden="true" />
      {label}
    </span>
  )
}
