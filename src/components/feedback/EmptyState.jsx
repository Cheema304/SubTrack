import './EmptyState.css'

/**
 * EmptyState — shown when a list or dataset has no records.
 *
 * Props:
 *   title   — string
 *   message — string
 *   action  — ReactNode (optional; e.g. a Button to add first item)
 *   icon    — ReactNode (optional; Lucide icon or similar)
 *   inline  — boolean; reduces padding
 */
export function EmptyState({ title, message, action, icon, inline = false }) {
  return (
    <div className={`empty-state ${inline ? 'empty-state--inline' : ''}`}>
      {icon && (
        <span className="empty-state__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <h3 className="empty-state__title">{title}</h3>
      {message && <p className="empty-state__message">{message}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  )
}
