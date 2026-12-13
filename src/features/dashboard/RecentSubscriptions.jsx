/**
 * RecentSubscriptions — dashboard panel listing the 5 most recently added subscriptions.
 * Uses a clean table on desktop and a stacked list on mobile.
 */

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import { recentlyAdded } from '../../utils/subscriptionCalculations'
import { BILLING_FREQUENCY_LABELS } from '../../constants/subscription'
import { StatusIndicator } from '../../components/ui/StatusIndicator'
import './RecentSubscriptions.css'

export function RecentSubscriptions({ subscriptions }) {
  const items = recentlyAdded(subscriptions, 5)

  if (items.length === 0) {
    return (
      <p className="recent-subs__empty">No subscriptions added yet.</p>
    )
  }

  return (
    <div className="recent-subs">
      {/* Desktop table */}
      <div className="recent-subs__table-wrap" role="region" aria-label="Recent subscriptions">
        <table className="recent-subs__table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Category</th>
              <th scope="col">Billing</th>
              <th scope="col" className="recent-subs__th--right">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((sub) => (
              <tr key={sub.id}>
                <td>
                  <Link to={`/subscriptions/${sub.id}`} className="recent-subs__name-link">
                    {sub.name}
                  </Link>
                </td>
                <td className="recent-subs__td--secondary">{sub.category}</td>
                <td className="recent-subs__td--secondary">
                  {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
                </td>
                <td className="recent-subs__td--right recent-subs__td--amount">
                  {formatCurrency(sub.price)}
                </td>
                <td>
                  <StatusIndicator status={sub.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <ul className="recent-subs__mobile-list" aria-label="Recent subscriptions">
        {items.map((sub) => (
          <li key={sub.id} className="recent-subs__mobile-item">
            <div className="recent-subs__mobile-row">
              <Link to={`/subscriptions/${sub.id}`} className="recent-subs__name-link">
                {sub.name}
              </Link>
              <span className="recent-subs__mobile-amount">{formatCurrency(sub.price)}</span>
            </div>
            <div className="recent-subs__mobile-row recent-subs__mobile-row--sub">
              <span className="recent-subs__mobile-meta">
                {sub.category} · {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
              </span>
              <StatusIndicator status={sub.status} />
            </div>
          </li>
        ))}
      </ul>

      <div className="recent-subs__footer">
        <Link to="/subscriptions" className="recent-subs__view-link">
          View all subscriptions <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
