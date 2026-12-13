import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { MobileNavigation } from './MobileNavigation'
import './AppLayout.css'

/**
 * AppLayout — root shell wrapping all authenticated pages.
 * Renders the desktop sidebar, mobile header, and the page content via <Outlet />.
 */
export function AppLayout() {
  return (
    <div className="app-layout">
      {/* Desktop sidebar — hidden on mobile via CSS */}
      <Sidebar />

      {/* Main area: mobile header + page content */}
      <div className="app-layout__main">
        {/* Mobile header — hidden on desktop via CSS */}
        <MobileNavigation />

        {/* Page content */}
        <main id="main-content" className="app-layout__content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
