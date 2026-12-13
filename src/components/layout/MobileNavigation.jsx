import { useState, useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X, LayoutDashboard, CreditCard, CalendarClock, BarChart2, Settings } from 'lucide-react'
import './MobileNavigation.css'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/renewals', label: 'Renewals', icon: CalendarClock },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

/**
 * MobileNavigation — compact header with slide-in nav menu for mobile.
 * Visible only on screens < 768px.
 */
export function MobileNavigation() {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()
  const menuRef = useRef(null)
  const toggleRef = useRef(null)

  // Close on route change
  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  // Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  // Trap focus within the open menu
  useEffect(() => {
    if (!isOpen || !menuRef.current) return
    // Focus first nav link
    const firstLink = menuRef.current.querySelector('a')
    firstLink?.focus()

    // Prevent body scroll
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const handleClose = () => {
    setIsOpen(false)
    toggleRef.current?.focus()
  }

  // Current page label for the header
  const currentPage = NAV_ITEMS.find((item) => {
    if (item.end) return location.pathname === item.to
    return location.pathname.startsWith(item.to)
  })

  return (
    <>
      <header className="mobile-header" aria-label="Application header">
        <div className="mobile-header__brand">
          <span className="mobile-header__brand-icon" aria-hidden="true">
            <MobileBrandIcon />
          </span>
          <span className="mobile-header__brand-name">SubTrack</span>
        </div>
        <button
          ref={toggleRef}
          type="button"
          className="mobile-header__menu-toggle"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-menu"
        >
          {isOpen ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
        </button>
      </header>

      {/* Overlay */}
      {isOpen && (
        <div
          className="mobile-nav__overlay"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      {/* Nav menu */}
      <nav
        id="mobile-nav-menu"
        ref={menuRef}
        className={`mobile-nav ${isOpen ? 'mobile-nav--open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
        inert={!isOpen ? '' : undefined}
      >
        <div className="mobile-nav__header">
          <span className="mobile-nav__title">Menu</span>
          <button
            type="button"
            className="mobile-nav__close"
            onClick={handleClose}
            aria-label="Close navigation menu"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <ul className="mobile-nav__list" role="list">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`
                }
                onClick={handleClose}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden="true" />
                    <span>{label}</span>
                    {isActive && <span className="sr-only">(current page)</span>}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

function MobileBrandIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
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
