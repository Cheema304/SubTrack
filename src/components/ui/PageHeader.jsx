import './PageHeader.css'

/**
 * PageHeader — consistent page-level heading area.
 *
 * Props:
 *   title       — string (required)
 *   description — string (optional)
 *   actions     — ReactNode (optional; rendered at the right on desktop)
 */
export function PageHeader({ title, description, actions }) {
  return (
    <div className="page-header">
      <div className="page-header__text">
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  )
}
