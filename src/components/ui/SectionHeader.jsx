import './SectionHeader.css'

/**
 * SectionHeader — heading for a content section within a page.
 *
 * Props:
 *   title   — string
 *   action  — ReactNode (optional; small action link or button at the right)
 *   as      — heading element: 'h2' | 'h3'  (default: 'h2')
 */
export function SectionHeader({ title, action, as: Tag = 'h2' }) {
  return (
    <div className="section-header">
      <Tag className="section-header__title">{title}</Tag>
      {action && <div className="section-header__action">{action}</div>}
    </div>
  )
}
