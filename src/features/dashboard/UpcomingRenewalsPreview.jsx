/**
 * UpcomingRenewalsPreview — small dashboard panel showing the next upcoming renewals.
 * Shows up to 5 active subscriptions with the soonest renewal dates.
 * Includes a link to the full /renewals page.
 */

import { Link } from 'react-router-dom'
import { CalendarClock, ArrowRight } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import { formatDate, formatRelativeRenewal, getRenewalStatus } from '../../utils/dates'
import { upcomingRenewals } from '../../utils/subscriptionCalculations'
import { BILLING_FREQUENCY_LABELS } from '../../constants/subscription'
import './UpcomingRenewalsPreview.css'

const STATUS_CLASS = {
  overdue: 'renewal-row__days--overdue',
  today: 'renewal-row__days--today',
  upcoming: 'renewal-row__days--upcoming',
  future: '',
  unknown: '',
}

export function UpcomingRenewalsPreview({ subscriptions, reminderWindowDays = 7 }) {
  // Show upcoming within window, plus a few more if the window has none
  const withinWindow = upcomingRenewals(subscriptions, reminderWindowDays)
  // Always show at least up to 5 — extend search if needed
  const extended = upcomingRenewals(subscriptions, 60)
  const items = (withinWindow.length >= 1 ? extended : extended).slice(0, 5)

  if (items.length === 0) {
    return (
      <div className="renewals-preview renewals-preview--empty">
        <CalendarClock size={22} strokeWidth={1.5} aria-hidden="true" />
        <p>No upcoming renewals</p>
        <Link to="/renewals" className="renewals-preview__link">
          View renewals
        </Link>
      </div>
    )
  }

  return (
    <div className="renewals-preview">
      <ul className="renewals-preview__list" aria-label="Upcoming renewals">
        {items.map((sub) => {
          const urgency = getRenewalStatus(sub.nextRenewalDate, reminderWindowDays)
          return (
            <li key={sub.id} className="renewal-row">
              <div className="renewal-row__info">
                <span className="renewal-row__name">{sub.name}</span>
                <span className="renewal-row__date">{formatDate(sub.nextRenewalDate)}</span>
              </div>
              <div className="renewal-row__meta">
                <span className={`renewal-row__days ${STATUS_CLASS[urgency] || ''}`}>
                  {formatRelativeRenewal(sub.nextRenewalDate)}
                </span>
                <span className="renewal-row__amount">
                  {formatCurrency(sub.price)}{' '}
                  <span className="renewal-row__freq">
                    {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
                  </span>
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="renewals-preview__footer">
        <Link to="/renewals" className="renewals-preview__link">
          View all renewals <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
