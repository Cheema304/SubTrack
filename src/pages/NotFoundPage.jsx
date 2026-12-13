import { Link } from 'react-router-dom'
import './NotFoundPage.css'

/**
 * NotFoundPage — displayed for any unmatched route.
 * Route: * (catch-all)
 */
export default function NotFoundPage() {
  return (
    <main className="not-found" id="main-content">
      <div className="not-found__content">
        <p className="not-found__code" aria-hidden="true">
          404
        </p>
        <h1 className="not-found__title">Page not found</h1>
        <p className="not-found__message">
          The page you requested does not exist or may have been moved.
        </p>
        <Link to="/" className="not-found__link">
          Return to Overview
        </Link>
      </div>
    </main>
  )
}
