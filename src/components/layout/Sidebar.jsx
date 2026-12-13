import { NavLink } from 'react-router-dom'
import { LayoutDashboard, CreditCard, CalendarClock, BarChart2, Settings } from 'lucide-react'
import './Sidebar.css'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/renewals', label: 'Renewals', icon: CalendarClock },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

/**
 * Sidebar — desktop left-side navigation.
 * Always visible on screens ≥ 768px.
 */
export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Main navigation">
      {/* Brand */}
      <div className="sidebar__brand" aria-label="SubTrack">
        <span className="sidebar__brand-icon" aria-hidden="true">
          <BrandIcon />
        </span>
        <span className="sidebar__brand-name">SubTrack</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar__nav" aria-label="Primary navigation">
        <ul className="sidebar__nav-list" role="list">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `sidebar__nav-link ${isActive ? 'sidebar__nav-link--active' : ''}`
                }
                aria-current={undefined}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden="true" />
                    <span>{label}</span>
                    {isActive && <span className="sr-only">(current page)</span>}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer note */}
      <div className="sidebar__footer">
        <p className="sidebar__footer-text">ICT930 — Semester 2, 2026</p>
      </div>
    </aside>
  )
}

/* Simple mark-style brand icon */
function BrandIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="20" height="20" rx="5" fill="#262626" />
      <path
        d="M5 7h10M5 10h7M5 13h5"
        stroke="#ffffff"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}
