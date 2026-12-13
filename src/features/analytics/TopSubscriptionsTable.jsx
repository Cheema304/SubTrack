/**
 * TopSubscriptionsTable — ranked list of active subscriptions by monthly equivalent cost.
 */

import { formatCurrency } from '../../utils/currency'
import { rankedByMonthlyCost } from '../../utils/subscriptionCalculations'
import { BILLING_FREQUENCY_LABELS } from '../../constants/subscription'
import './TopSubscriptionsTable.css'

export function TopSubscriptionsTable({ subscriptions, selectedCategory = null }) {
  let ranked = rankedByMonthlyCost(subscriptions)

  if (selectedCategory) {
    ranked = ranked.filter((s) => s.category === selectedCategory)
  }

  if (ranked.length === 0) {
    return (
      <p className="top-subs__empty">
        {selectedCategory
          ? `No active subscriptions in "${selectedCategory}".`
          : 'No active subscriptions to display.'}
      </p>
    )
  }

  return (
    <div className="top-subs">
      {/* Desktop table */}
      <div className="top-subs__table-wrap" role="region" aria-label="Subscriptions ranked by cost">
        <table className="top-subs__table">
          <thead>
            <tr>
              <th scope="col" className="top-subs__th--rank">#</th>
              <th scope="col">Name</th>
              <th scope="col">Category</th>
              <th scope="col">Billing</th>
              <th scope="col" className="top-subs__th--right">Amount</th>
              <th scope="col" className="top-subs__th--right">Monthly est.</th>
              <th scope="col" className="top-subs__th--right">Annual est.</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((sub, i) => (
              <tr key={sub.id}>
                <td className="top-subs__td--rank">{i + 1}</td>
                <td className="top-subs__td--name">{sub.name}</td>
                <td className="top-subs__td--secondary">{sub.category}</td>
                <td className="top-subs__td--secondary">
                  {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency}
                </td>
                <td className="top-subs__td--right top-subs__td--mono">
                  {formatCurrency(sub.price)}
                </td>
                <td className="top-subs__td--right top-subs__td--mono top-subs__td--emphasis">
                  {formatCurrency(sub.monthlyCost)}
                </td>
                <td className="top-subs__td--right top-subs__td--mono">
                  {formatCurrency(sub.annualCostCalc)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <ul className="top-subs__mobile" aria-label="Subscriptions ranked by cost">
        {ranked.map((sub, i) => (
          <li key={sub.id} className="top-subs__mobile-item">
            <div className="top-subs__mobile-row">
              <span className="top-subs__mobile-rank">{i + 1}</span>
              <span className="top-subs__mobile-name">{sub.name}</span>
              <span className="top-subs__mobile-monthly">{formatCurrency(sub.monthlyCost)}/mo</span>
            </div>
            <div className="top-subs__mobile-sub">
              <span className="top-subs__mobile-meta">
                {sub.category} · {BILLING_FREQUENCY_LABELS[sub.billingFrequency] ?? sub.billingFrequency} · {formatCurrency(sub.price)}
              </span>
              <span className="top-subs__mobile-annual">{formatCurrency(sub.annualCostCalc)}/yr</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
